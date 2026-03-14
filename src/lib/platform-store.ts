import { addDays, format, subDays, subMonths } from "date-fns";
import {
  analyzeDocumentText,
  calculateRiskAssessment,
  evaluateRules,
} from "@/lib/risk-engine";
import {
  AdminSnapshot,
  Alert,
  Application,
  ApplicationDetail,
  ApplicationStatus,
  DashboardAnalytics,
  Decision,
  DecisionOutcome,
  DemoStore,
  DocumentRecord,
  DocumentType,
  ModelDefinition,
  PerformanceMetric,
  ReportsSnapshot,
  ResourceName,
  RiskProfile,
  RiskScore,
  SessionUser,
  UnderwritingRule,
  Workflow,
  WorkflowStage,
} from "@/lib/types";

const DEMO_NOW = new Date("2026-03-14T09:00:00.000Z");

const SYSTEM_ACTOR: SessionUser = {
  id: "system-001",
  name: "Helix Automation",
  role: "admin",
  teamId: "team-ops",
  email: "automation@helix-demo.io",
  title: "Automation Engine",
};

const counters: Record<string, number> = {};

function nextId(prefix: string) {
  counters[prefix] = (counters[prefix] ?? 0) + 1;
  return `${prefix}-${String(counters[prefix]).padStart(3, "0")}`;
}

function resetCounters() {
  Object.keys(counters).forEach((key) => {
    delete counters[key];
  });
}

function clone<T>(value: T) {
  return structuredClone(value);
}

function isoDaysAgo(days: number) {
  return subDays(DEMO_NOW, days).toISOString();
}

function isoDaysFromNow(days: number) {
  return addDays(DEMO_NOW, days).toISOString();
}

function addAudit(
  store: DemoStore,
  entityType: string,
  entityId: string,
  action: string,
  actor: SessionUser,
  details: string,
  createdAt = new Date().toISOString(),
) {
  store.audits.unshift({
    id: nextId("audit"),
    entityType,
    entityId,
    action,
    actorId: actor.id,
    actorName: actor.name,
    details,
    createdAt,
  });
}

function addAlert(
  store: DemoStore,
  title: string,
  description: string,
  severity: Alert["severity"],
  applicationId?: string,
  createdAt = new Date().toISOString(),
) {
  const alert: Alert = {
    id: nextId("alert"),
    applicationId,
    title,
    description,
    severity,
    status: "open",
    createdAt,
  };

  store.alerts.unshift(alert);
  return alert;
}

function emitEvent(store: DemoStore, eventType: string, entityId: string) {
  const now = new Date().toISOString();
  store.integrations = store.integrations.map((integration) =>
    integration.status === "active" && integration.eventTypes.includes(eventType)
      ? {
          ...integration,
          lastDeliveryAt: now,
        }
      : integration,
  );

  addAudit(
    store,
    "integration",
    entityId,
    "webhook.dispatch",
    SYSTEM_ACTOR,
    `Queued ${eventType} webhook deliveries for subscribed integrations.`,
    now,
  );
}

function getWorkflowStage(status: ApplicationStatus): WorkflowStage {
  switch (status) {
    case "Approved":
    case "Auto Approved":
      return "Issued";
    case "Rejected":
      return "Decision";
    case "Pending Documents":
      return "Pending Docs";
    case "In Review":
      return "Review";
    default:
      return "Scoring";
  }
}

function getRequiredDocuments(application: Application) {
  return application.requestedDocuments.length
    ? application.requestedDocuments
    : ([
        "inspection_report",
        "financial_statement",
        "property_schedule",
        "loss_runs",
      ] as DocumentType[]);
}

function computePremium(application: Application, score: number) {
  const baseRate = application.coverageRequested * 0.012;
  return Math.round(baseRate * (1 + score / 150));
}

function syncUnderwriterMetrics(store: DemoStore) {
  store.underwriters = store.underwriters.map((underwriter) => {
    const applications = store.applications.filter(
      (application) =>
        application.assignedUnderwriterId === underwriter.id &&
        !["Approved", "Rejected", "Auto Approved"].includes(application.status),
    );

    const decisions = store.decisions.filter(
      (decision) => decision.actorId === underwriter.id,
    );
    const approvedDecisions = decisions.filter(
      (decision) => decision.outcome === "approve",
    );
    const approvalRate = decisions.length
      ? Math.round((approvedDecisions.length / decisions.length) * 100)
      : underwriter.approvalRate;

    return {
      ...underwriter,
      activeCases: applications.length,
      approvalRate,
      productivityScore: Math.min(
        99,
        Math.round((approvalRate + Math.max(0, 72 - underwriter.avgTurnaroundHours)) / 1.6),
      ),
    };
  });

  const metrics: PerformanceMetric[] = [];
  store.underwriters.forEach((underwriter) => {
    metrics.push({
      id: nextId("metric"),
      underwriterId: underwriter.id,
      metric: "decisions_per_week",
      unit: "count",
      value: store.decisions.filter((decision) => decision.actorId === underwriter.id).length,
      capturedAt: DEMO_NOW.toISOString(),
    });
    metrics.push({
      id: nextId("metric"),
      underwriterId: underwriter.id,
      metric: "avg_turnaround_hours",
      unit: "hours",
      value: underwriter.avgTurnaroundHours,
      capturedAt: DEMO_NOW.toISOString(),
    });
  });

  store.performanceMetrics = metrics;
}

function createSeedStore(): DemoStore {
  resetCounters();

  const teams = [
    {
      id: nextId("team"),
      name: "Property North America",
      focus: "Commercial property and inland marine",
      memberIds: [] as string[],
    },
    {
      id: nextId("team"),
      name: "Specialty Complex Risk",
      focus: "High-hazard manufacturing and hospitality",
      memberIds: [] as string[],
    },
    {
      id: nextId("team"),
      name: "RiskOps",
      focus: "Platform operations and model governance",
      memberIds: [] as string[],
    },
  ];

  const underwriters = [
    {
      id: nextId("uw"),
      name: "Maya Chen",
      email: "maya.chen@helix-demo.io",
      title: "Senior Underwriter",
      teamId: teams[0].id,
      specialty: "Middle market property",
      activeCases: 0,
      approvalRate: 77,
      avgTurnaroundHours: 18,
      productivityScore: 84,
    },
    {
      id: nextId("uw"),
      name: "Arjun Patel",
      email: "arjun.patel@helix-demo.io",
      title: "Complex Risk Lead",
      teamId: teams[1].id,
      specialty: "Hospitality and CAT-exposed portfolios",
      activeCases: 0,
      approvalRate: 68,
      avgTurnaroundHours: 23,
      productivityScore: 79,
    },
    {
      id: nextId("uw"),
      name: "Olivia Martinez",
      email: "olivia.martinez@helix-demo.io",
      title: "Automation Underwriter",
      teamId: teams[0].id,
      specialty: "Straight-through processing",
      activeCases: 0,
      approvalRate: 86,
      avgTurnaroundHours: 11,
      productivityScore: 88,
    },
  ];

  teams[0].memberIds = [underwriters[0].id, underwriters[2].id];
  teams[1].memberIds = [underwriters[1].id];
  teams[2].memberIds = [SYSTEM_ACTOR.id];

  const products = [
    {
      id: nextId("prod"),
      name: "Commercial Property Plus",
      lineOfBusiness: "Commercial Property",
      appetite: "Food processing, logistics, life sciences, light manufacturing",
      autoApprovalThreshold: 28,
      defaultPremium: 44_000,
    },
    {
      id: nextId("prod"),
      name: "Specialty CAT Guard",
      lineOfBusiness: "Excess & Surplus",
      appetite: "Wind, wildfire, and CAT-exposed middle market risks",
      autoApprovalThreshold: 20,
      defaultPremium: 92_000,
    },
    {
      id: nextId("prod"),
      name: "MGA Velocity Package",
      lineOfBusiness: "Package",
      appetite: "Small business program business routed through MGAs",
      autoApprovalThreshold: 32,
      defaultPremium: 28_000,
    },
  ];

  const models: ModelDefinition[] = [
    {
      id: nextId("model"),
      name: "Helix RiskNet",
      version: "2026.03",
      description: "Champion model blending claims, property, geographic, and financial indicators.",
      accuracy: 91.7,
      driftStatus: "stable",
      updatedAt: isoDaysAgo(2),
    },
    {
      id: nextId("model"),
      name: "Anomaly Sentinel",
      version: "2026.01",
      description: "Fraud anomaly detector tuned for MGA-submitted applications.",
      accuracy: 88.4,
      driftStatus: "watch",
      updatedAt: isoDaysAgo(14),
    },
    {
      id: nextId("model"),
      name: "ClaimCast",
      version: "2026.02",
      description: "Predictive claim probability estimator for annualized loss likelihood.",
      accuracy: 86.9,
      driftStatus: "stable",
      updatedAt: isoDaysAgo(7),
    },
  ];

  const rules: UnderwritingRule[] = [
    {
      id: nextId("rule"),
      name: "Low revenue loss spike",
      description: "Escalate smaller accounts with multiple losses.",
      status: "active",
      action: "flag_high_risk",
      priority: 9,
      conditions: [
        { field: "revenue", operator: "lt", value: 1_000_000 },
        { field: "claimsCount", operator: "gt", value: 2 },
      ],
      updatedAt: isoDaysAgo(1),
    },
    {
      id: nextId("rule"),
      name: "Coastal wind packet",
      description: "Route CAT-exposed hospitality risks to senior underwriting.",
      status: "active",
      action: "route_senior_underwriter",
      priority: 8,
      conditions: [
        { field: "state", operator: "eq", value: "FL" },
        { field: "riskFactors", operator: "contains", value: "Coastal wind exposure" },
      ],
      updatedAt: isoDaysAgo(3),
    },
    {
      id: nextId("rule"),
      name: "Straight-through threshold",
      description: "Auto-approve low-risk complete submissions.",
      status: "active",
      action: "auto_approve",
      priority: 10,
      conditions: [
        { field: "score", operator: "lte", value: 28 },
        { field: "fraudScore", operator: "lt", value: 20 },
        { field: "documentsComplete", operator: "eq", value: true },
      ],
      updatedAt: isoDaysAgo(1),
    },
    {
      id: nextId("rule"),
      name: "Hazmat documentation gate",
      description: "Pause hazardous operations that arrive without complete schedules.",
      status: "active",
      action: "request_documents",
      priority: 7,
      conditions: [
        { field: "riskFactors", operator: "contains", value: "Hazardous materials" },
        { field: "documentsComplete", operator: "eq", value: false },
      ],
      updatedAt: isoDaysAgo(4),
    },
  ];

  const customers = [
    {
      id: nextId("cust"),
      name: "Horizon Freight Group",
      brokerName: "Atlas Brokers",
      industry: "Logistics",
      geography: "Dallas, TX",
      revenue: 3_200_000,
      email: "risk@horizonfreight.com",
      createdAt: isoDaysAgo(21),
    },
    {
      id: nextId("cust"),
      name: "Blue Harbor Hospitality",
      brokerName: "Sequoia MGA",
      industry: "Hospitality",
      geography: "Fort Lauderdale, FL",
      revenue: 18_500_000,
      email: "finance@blueharbor.co",
      createdAt: isoDaysAgo(18),
    },
    {
      id: nextId("cust"),
      name: "Redwood Foods",
      brokerName: "Bridgegate Risk",
      industry: "Food Processing",
      geography: "Sacramento, CA",
      revenue: 9_800_000,
      email: "controller@redwoodfoods.com",
      createdAt: isoDaysAgo(17),
    },
    {
      id: nextId("cust"),
      name: "Summit Cold Storage",
      brokerName: "Praxis Underwriting",
      industry: "Cold Storage",
      geography: "Joliet, IL",
      revenue: 1_100_000,
      email: "ops@summitcold.com",
      createdAt: isoDaysAgo(9),
    },
    {
      id: nextId("cust"),
      name: "Prairie Health Labs",
      brokerName: "MedSure Partners",
      industry: "Life Sciences",
      geography: "Boulder, CO",
      revenue: 2_400_000,
      email: "risk@prairiehealthlabs.com",
      createdAt: isoDaysAgo(5),
    },
    {
      id: nextId("cust"),
      name: "Northline Fabrication",
      brokerName: "Foundry MGA",
      industry: "Manufacturing",
      geography: "Cleveland, OH",
      revenue: 6_700_000,
      email: "cfo@northlinefab.com",
      createdAt: isoDaysAgo(7),
    },
  ];

  const integrations = [
    {
      id: nextId("int"),
      name: "Carrier Core API",
      endpoint: "https://carrier-core.example.com/webhooks/riskops",
      eventTypes: ["application.created", "decision.created", "alert.created"],
      status: "active" as const,
      lastDeliveryAt: isoDaysAgo(1),
    },
    {
      id: nextId("int"),
      name: "Slack Ops Alerts",
      endpoint: "https://hooks.slack.com/services/demo/ops",
      eventTypes: ["alert.created", "rule.updated"],
      status: "active" as const,
      lastDeliveryAt: isoDaysAgo(0),
    },
    {
      id: nextId("int"),
      name: "MGA Partner Event Bus",
      endpoint: "https://mga-partner.example.com/events",
      eventTypes: ["application.created", "document.processed"],
      status: "paused" as const,
      lastDeliveryAt: isoDaysAgo(12),
    },
  ];

  const reports = [
    {
      id: nextId("report"),
      name: "Weekly Underwriting Operations",
      period: "Week of Mar 10, 2026",
      status: "ready" as const,
      generatedAt: isoDaysAgo(0),
      highlights: [
        "Auto-approval share increased 11%.",
        "Hospitality CAT exposure remained above target appetite.",
      ],
    },
    {
      id: nextId("report"),
      name: "Portfolio Risk Rollup",
      period: "March 2026",
      status: "ready" as const,
      generatedAt: isoDaysAgo(1),
      highlights: [
        "High-risk submissions concentrated in FL and IL.",
        "Average score improved 6 points month over month.",
      ],
    },
    {
      id: nextId("report"),
      name: "Model Governance Review",
      period: "Q1 2026",
      status: "running" as const,
      generatedAt: isoDaysAgo(2),
      highlights: ["Anomaly Sentinel drift watch remains open."],
    },
  ];

  const store: DemoStore = {
    applications: [],
    customers,
    products,
    policies: [],
    risks: [],
    scores: [],
    decisions: [],
    documents: [],
    underwriters,
    teams,
    rules,
    workflows: [],
    models,
    claims: [],
    audits: [],
    alerts: [],
    reports,
    performanceMetrics: [],
    integrations,
    adminSettings: {
      automationThreshold: 28,
      fraudThreshold: 22,
      documentSlaHours: 12,
      activeModelId: models[0].id,
      webhookSigningSecretPreview: "whsec_demo_7a1e...",
    },
  };

  const seedApplications = [
    {
      customerId: customers[0].id,
      productId: products[0].id,
      businessName: customers[0].name,
      brokerName: customers[0].brokerName,
      industry: customers[0].industry,
      propertyAddress: "4150 Trinity Mills Rd, Dallas, TX",
      state: "TX",
      revenue: 3_200_000,
      employeeCount: 42,
      coverageRequested: 2_600_000,
      claimsCount: 1,
      claimsAmount: 125_000,
      riskFactors: ["Equipment aging", "High cargo turnover"],
      geographicRisk: "Hail and inland transit corridor",
      financialHealth: "Stable" as const,
      assignedUnderwriterId: underwriters[0].id,
      requestedDocuments: [
        "inspection_report",
        "financial_statement",
        "property_schedule",
        "loss_runs",
      ] as DocumentType[],
      submittedAt: isoDaysAgo(5),
      sourceChannel: "Broker" as const,
      notes: "Multi-site logistics risk with moderate transit accumulation.",
      documents: [
        {
          type: "inspection_report" as const,
          fileName: "horizon-inspection.pdf",
          text: "Inspection completed. Sprinkler coverage confirmed. Revenue $3.2 million. Claims: 1.",
        },
        {
          type: "financial_statement" as const,
          fileName: "horizon-financials.pdf",
          text: "Audited revenue $3.2 million with stable margin. No adverse going concern.",
        },
        {
          type: "property_schedule" as const,
          fileName: "horizon-property.pdf",
          text: "Warehouse schedule with roof replacement estimate only.",
        },
        {
          type: "loss_runs" as const,
          fileName: "horizon-loss-runs.pdf",
          text: "Claims: 1 closed loss paid 125000.",
        },
      ],
    },
    {
      customerId: customers[1].id,
      productId: products[1].id,
      businessName: customers[1].name,
      brokerName: customers[1].brokerName,
      industry: customers[1].industry,
      propertyAddress: "22 Seabreeze Ave, Fort Lauderdale, FL",
      state: "FL",
      revenue: 18_500_000,
      employeeCount: 138,
      coverageRequested: 22_000_000,
      claimsCount: 4,
      claimsAmount: 910_000,
      riskFactors: ["Coastal wind exposure", "Hospitality occupancy", "Outdated electrical"],
      geographicRisk: "CAT wind and surge corridor",
      financialHealth: "Stable" as const,
      assignedUnderwriterId: underwriters[1].id,
      requestedDocuments: [
        "inspection_report",
        "financial_statement",
        "property_schedule",
        "loss_runs",
      ] as DocumentType[],
      submittedAt: isoDaysAgo(3),
      sourceChannel: "Agent" as const,
      notes: "Resort renewal moved from incumbent after deductible changes.",
      documents: [
        {
          type: "financial_statement" as const,
          fileName: "blueharbor-financials.pdf",
          text: "Unaudited hospitality revenue $18.5 million. Claims: 4.",
        },
        {
          type: "loss_runs" as const,
          fileName: "blueharbor-loss-runs.pdf",
          text: "Claims: 4. Estimate only pending litigation for one slip-and-fall event.",
        },
      ],
    },
    {
      customerId: customers[2].id,
      productId: products[0].id,
      businessName: customers[2].name,
      brokerName: customers[2].brokerName,
      industry: customers[2].industry,
      propertyAddress: "880 Delta Park, Sacramento, CA",
      state: "CA",
      revenue: 9_800_000,
      employeeCount: 74,
      coverageRequested: 6_500_000,
      claimsCount: 1,
      claimsAmount: 60_000,
      riskFactors: ["Wildfire fringe", "Cold storage equipment"],
      geographicRisk: "Wildfire secondary zone",
      financialHealth: "Strong" as const,
      assignedUnderwriterId: underwriters[0].id,
      requestedDocuments: [
        "inspection_report",
        "financial_statement",
        "property_schedule",
        "loss_runs",
      ] as DocumentType[],
      submittedAt: isoDaysAgo(12),
      sourceChannel: "Broker" as const,
      notes: "Modernized facility with robust cold-chain controls.",
      documents: [
        {
          type: "inspection_report" as const,
          fileName: "redwood-inspection.pdf",
          text: "Inspection complete. Sprinkler systems recently upgraded. Revenue $9.8 million. Claims: 1.",
        },
        {
          type: "financial_statement" as const,
          fileName: "redwood-financials.pdf",
          text: "Audited revenue $9.8 million with strong liquidity profile.",
        },
        {
          type: "property_schedule" as const,
          fileName: "redwood-schedule.pdf",
          text: "Property schedule includes cold storage buildings and backup generators.",
        },
        {
          type: "loss_runs" as const,
          fileName: "redwood-loss-runs.pdf",
          text: "Claims: 1 closed water damage incident paid 60000.",
        },
      ],
      seedDecision: {
        outcome: "approve" as const,
        reason: "Loss profile and controls fit appetite after wildfire mitigation review.",
        actorId: underwriters[0].id,
        actorName: underwriters[0].name,
        createdAt: isoDaysAgo(10),
      },
    },
    {
      customerId: customers[3].id,
      productId: products[1].id,
      businessName: customers[3].name,
      brokerName: customers[3].brokerName,
      industry: customers[3].industry,
      propertyAddress: "90 Commerce Way, Joliet, IL",
      state: "IL",
      revenue: 1_100_000,
      employeeCount: 16,
      coverageRequested: 3_200_000,
      claimsCount: 3,
      claimsAmount: 440_000,
      riskFactors: ["Ammonia refrigeration", "Aging roof", "Sprinkler impairment"],
      geographicRisk: "Severe convective storm and freeze exposure",
      financialHealth: "Constrained" as const,
      assignedUnderwriterId: underwriters[1].id,
      requestedDocuments: [
        "inspection_report",
        "financial_statement",
        "property_schedule",
        "loss_runs",
      ] as DocumentType[],
      submittedAt: isoDaysAgo(7),
      sourceChannel: "Agent" as const,
      notes: "Storage operator seeking a fast turnaround before lender renewal.",
      documents: [
        {
          type: "financial_statement" as const,
          fileName: "summit-financials.pdf",
          text: "Draft revenue $1.1 million with covenant pressure. Claims: 3.",
        },
      ],
      seedDecision: {
        outcome: "reject" as const,
        reason: "Combined hazard profile and documentation quality fall outside appetite.",
        actorId: underwriters[1].id,
        actorName: underwriters[1].name,
        createdAt: isoDaysAgo(4),
      },
    },
    {
      customerId: customers[4].id,
      productId: products[2].id,
      businessName: customers[4].name,
      brokerName: customers[4].brokerName,
      industry: customers[4].industry,
      propertyAddress: "1600 Pearl St, Boulder, CO",
      state: "CO",
      revenue: 2_400_000,
      employeeCount: 21,
      coverageRequested: 1_200_000,
      claimsCount: 0,
      claimsAmount: 0,
      riskFactors: ["Biological samples", "Temperature controlled"],
      geographicRisk: "Secondary hail exposure",
      financialHealth: "Strong" as const,
      assignedUnderwriterId: underwriters[2].id,
      requestedDocuments: [
        "inspection_report",
        "financial_statement",
        "property_schedule",
        "loss_runs",
      ] as DocumentType[],
      submittedAt: isoDaysAgo(2),
      sourceChannel: "Direct" as const,
      notes: "Growth-stage lab entering package program.",
      documents: [
        {
          type: "inspection_report" as const,
          fileName: "prairie-inspection.pdf",
          text: "Inspection complete. Sprinkler coverage confirmed. Revenue $2.4 million. Claims: 0.",
        },
        {
          type: "financial_statement" as const,
          fileName: "prairie-financials.pdf",
          text: "Audited revenue $2.4 million with positive cash runway.",
        },
        {
          type: "property_schedule" as const,
          fileName: "prairie-schedule.pdf",
          text: "Property schedule includes refrigerated sample storage and lab fit-out.",
        },
        {
          type: "loss_runs" as const,
          fileName: "prairie-loss-runs.pdf",
          text: "Claims: 0 over prior 5 years.",
        },
      ],
    },
    {
      customerId: customers[5].id,
      productId: products[0].id,
      businessName: customers[5].name,
      brokerName: customers[5].brokerName,
      industry: customers[5].industry,
      propertyAddress: "1450 Sparks Rd, Cleveland, OH",
      state: "OH",
      revenue: 6_700_000,
      employeeCount: 59,
      coverageRequested: 7_400_000,
      claimsCount: 2,
      claimsAmount: 320_000,
      riskFactors: ["Hazardous materials", "Welding operations"],
      geographicRisk: "Industrial corridor accumulation",
      financialHealth: "Stable" as const,
      assignedUnderwriterId: underwriters[0].id,
      requestedDocuments: [
        "inspection_report",
        "financial_statement",
        "property_schedule",
        "loss_runs",
      ] as DocumentType[],
      submittedAt: isoDaysAgo(1),
      sourceChannel: "Broker" as const,
      notes: "New submission from MGA program requiring manual review.",
      documents: [
        {
          type: "inspection_report" as const,
          fileName: "northline-inspection.pdf",
          text: "Inspection complete. Hazardous materials stored in segregated area. Revenue $6.7 million. Claims: 2.",
        },
        {
          type: "financial_statement" as const,
          fileName: "northline-financials.pdf",
          text: "Revenue $6.7 million with steady EBITDA profile.",
        },
      ],
    },
  ];

  seedApplications.forEach((seed) => {
    const application: Application = {
      id: nextId("app"),
      customerId: seed.customerId,
      productId: seed.productId,
      businessName: seed.businessName,
      brokerName: seed.brokerName,
      industry: seed.industry,
      propertyAddress: seed.propertyAddress,
      state: seed.state,
      revenue: seed.revenue,
      employeeCount: seed.employeeCount,
      coverageRequested: seed.coverageRequested,
      claimsCount: seed.claimsCount,
      claimsAmount: seed.claimsAmount,
      riskFactors: seed.riskFactors,
      geographicRisk: seed.geographicRisk,
      financialHealth: seed.financialHealth,
      status: "Submitted",
      queueCategory: "Medium Risk",
      assignedUnderwriterId: seed.assignedUnderwriterId,
      requestedDocuments: seed.requestedDocuments,
      submittedAt: seed.submittedAt,
      lastUpdatedAt: seed.submittedAt,
      sourceChannel: seed.sourceChannel,
      notes: seed.notes,
      fraudFlags: [],
      autoApprovalEligible: false,
    };

    store.applications.unshift(application);
    addAudit(
      store,
      "application",
      application.id,
      "application.created",
      SYSTEM_ACTOR,
      `${application.businessName} entered the underwriting intake queue.`,
      application.submittedAt,
    );

    const documents: DocumentRecord[] = seed.documents.map((document) => {
      const analysis = analyzeDocumentText(document.text, document.type);
      const record: DocumentRecord = {
        id: nextId("doc"),
        applicationId: application.id,
        type: document.type,
        fileName: document.fileName,
        extractedFields: analysis.extractedFields,
        summary: analysis.summary,
        confidence: analysis.confidence,
        anomalies: analysis.anomalies,
        uploadedAt: application.submittedAt,
      };

      store.documents.push(record);
      return record;
    });

    const claimAmountPerLoss =
      application.claimsCount > 0
        ? Math.round(application.claimsAmount / application.claimsCount)
        : 0;
    Array.from({ length: application.claimsCount }).forEach((_, index) => {
      store.claims.push({
        id: nextId("claim"),
        applicationId: application.id,
        lossDate: isoDaysAgo(180 + index * 45),
        claimType: index % 2 === 0 ? "Property damage" : "Liability",
        paidAmount: claimAmountPerLoss,
        status: "Closed",
      });
    });

    const assessment = calculateRiskAssessment(application, documents);
    const triggeredRules = evaluateRules(application, assessment, documents, store.rules);

    if (triggeredRules.some((rule) => rule.action === "route_senior_underwriter")) {
      application.assignedUnderwriterId = underwriters[1].id;
    }

    const queueCategory = triggeredRules.some((rule) => rule.action === "flag_high_risk")
      ? "High Risk"
      : triggeredRules.some((rule) => rule.action === "auto_approve") || assessment.autoApprovalEligible
        ? "Auto Approved"
        : assessment.queueCategory;

    application.queueCategory = queueCategory;
    application.autoApprovalEligible = queueCategory === "Auto Approved";
    application.fraudFlags = [
      ...assessment.fraudFlags,
      ...triggeredRules
        .filter((rule) => rule.action === "flag_high_risk")
        .map((rule) => rule.reason),
    ];

    const score: RiskScore = {
      id: nextId("score"),
      applicationId: application.id,
      overallScore: assessment.riskScore,
      riskCategory: assessment.riskCategory,
      claimProbability: Math.round(assessment.claimProbability),
      fraudScore: assessment.fraudScore,
      explanation: assessment.explanation,
      confidence: assessment.confidence,
      modelId: models[0].id,
      createdAt: application.submittedAt,
    };

    const risk: RiskProfile = {
      id: nextId("risk"),
      applicationId: application.id,
      geographicScore: assessment.geographicScore,
      propertyScore: assessment.propertyScore,
      claimsScore: assessment.claimsScore,
      financialScore: assessment.financialScore,
      modelId: models[0].id,
      keyDrivers: application.riskFactors,
      createdAt: application.submittedAt,
    };

    store.scores.push(score);
    store.risks.push(risk);
    addAudit(
      store,
      "score",
      score.id,
      "risk.score.generated",
      SYSTEM_ACTOR,
      `AI risk score ${score.overallScore} (${score.riskCategory}) generated for ${application.businessName}.`,
      application.submittedAt,
    );

    const missingDocumentCount = Math.max(
      0,
      getRequiredDocuments(application).length - documents.length,
    );
    if (queueCategory === "High Risk") {
      addAlert(
        store,
        "High-risk submission entered queue",
        `${application.businessName} crossed the high-risk threshold with score ${score.overallScore}.`,
        "critical",
        application.id,
        application.submittedAt,
      );
    }

    if (missingDocumentCount > 0) {
      addAlert(
        store,
        "Missing submission evidence",
        `${application.businessName} is missing ${missingDocumentCount} required documents.`,
        "warning",
        application.id,
        application.submittedAt,
      );
    }

    application.status =
      missingDocumentCount > 0 || triggeredRules.some((rule) => rule.action === "request_documents")
        ? "Pending Documents"
        : "In Review";
    application.lastUpdatedAt = application.submittedAt;

    if (application.autoApprovalEligible) {
      applyDecision(
        store,
        application.id,
        "approve",
        "Met straight-through processing thresholds with complete supporting evidence.",
        SYSTEM_ACTOR,
        application.submittedAt,
      );
    }

    if (seed.seedDecision) {
      applyDecision(
        store,
        application.id,
        seed.seedDecision.outcome,
        seed.seedDecision.reason,
        {
          id: seed.seedDecision.actorId,
          name: seed.seedDecision.actorName,
          role: "underwriter",
          teamId: teams[0].id,
          email: "",
          title: "Underwriter",
        },
        seed.seedDecision.createdAt,
      );
    }

    upsertWorkflow(store, application.id);
  });

  addAudit(
    store,
    "rule",
    rules[0].id,
    "rule.updated",
    SYSTEM_ACTOR,
    "Underwriting rules synchronized from demo configuration.",
    isoDaysAgo(0),
  );

  syncUnderwriterMetrics(store);
  return store;
}

function upsertWorkflow(store: DemoStore, applicationId: string) {
  const application = store.applications.find((item) => item.id === applicationId);
  if (!application) {
    return;
  }

  const existing = store.workflows.find((workflow) => workflow.applicationId === applicationId);
  const priority: Workflow["priority"] =
    application.queueCategory === "High Risk"
      ? "High"
      : application.queueCategory === "Medium Risk"
        ? "Medium"
        : "Low";

  const workflow: Workflow = {
    id: existing?.id ?? nextId("wf"),
    applicationId,
    stage: getWorkflowStage(application.status),
    ownerId: application.assignedUnderwriterId,
    priority,
    slaHours: application.queueCategory === "High Risk" ? 4 : application.queueCategory === "Medium Risk" ? 12 : 24,
    updatedAt: application.lastUpdatedAt,
  };

  if (existing) {
    store.workflows = store.workflows.map((item) =>
      item.applicationId === applicationId ? workflow : item,
    );
  } else {
    store.workflows.unshift(workflow);
  }
}

function applyDecision(
  store: DemoStore,
  applicationId: string,
  outcome: DecisionOutcome,
  reason: string,
  actor: SessionUser,
  createdAt = new Date().toISOString(),
) {
  const application = store.applications.find((item) => item.id === applicationId);
  if (!application) {
    throw new Error("Application not found");
  }

  const decision: Decision = {
    id: nextId("decision"),
    applicationId,
    outcome,
    reason,
    actorId: actor.id,
    actorName: actor.name,
    createdAt,
  };

  store.decisions.unshift(decision);

  if (outcome === "approve") {
    application.status = actor.id === SYSTEM_ACTOR.id ? "Auto Approved" : "Approved";
    application.queueCategory =
      actor.id === SYSTEM_ACTOR.id ? "Auto Approved" : application.queueCategory;
    const policyExists = store.policies.some((policy) => policy.applicationId === applicationId);
    if (!policyExists) {
      const latestScore = store.scores.find((score) => score.applicationId === applicationId);
      store.policies.unshift({
        id: nextId("policy"),
        applicationId,
        customerId: application.customerId,
        productId: application.productId,
        premium: computePremium(application, latestScore?.overallScore ?? 35),
        status: "Active",
        inceptionDate: createdAt,
        expirationDate: isoDaysFromNow(365),
      });
    }
  }

  if (outcome === "reject") {
    application.status = "Rejected";
  }

  if (outcome === "request_more_info") {
    application.status = "Pending Documents";
  }

  application.lastUpdatedAt = createdAt;
  upsertWorkflow(store, applicationId);
  addAudit(
    store,
    "decision",
    decision.id,
    "decision.created",
    actor,
    `${actor.name} chose ${outcome} for ${application.businessName}. ${reason}`,
    createdAt,
  );
  emitEvent(store, "decision.created", decision.id);
  return decision;
}

declare global {
  // eslint-disable-next-line no-var
  var __HELIX_RISKOPS_STORE__: DemoStore | undefined;
}

export function getStore() {
  if (!globalThis.__HELIX_RISKOPS_STORE__) {
    globalThis.__HELIX_RISKOPS_STORE__ = createSeedStore();
  }

  return globalThis.__HELIX_RISKOPS_STORE__;
}

export function resetStore() {
  globalThis.__HELIX_RISKOPS_STORE__ = createSeedStore();
  return clone(globalThis.__HELIX_RISKOPS_STORE__);
}

export function listResource(resource: ResourceName) {
  return clone(getStore()[resource]);
}

export function getResourceItem(resource: ResourceName, id: string) {
  const collection = getStore()[resource] as Array<{ id: string }>;
  const item = collection.find((record) => record.id === id);
  return item ? clone(item) : null;
}

export function getApplicationDetail(id: string): ApplicationDetail | null {
  const store = getStore();
  const application = store.applications.find((item) => item.id === id);
  if (!application) {
    return null;
  }

  return clone({
    application,
    customer: store.customers.find((item) => item.id === application.customerId),
    product: store.products.find((item) => item.id === application.productId),
    score: store.scores.find((item) => item.applicationId === id),
    risk: store.risks.find((item) => item.applicationId === id),
    workflow: store.workflows.find((item) => item.applicationId === id),
    documents: store.documents.filter((item) => item.applicationId === id),
    decisions: store.decisions.filter((item) => item.applicationId === id),
    audits: store.audits.filter((item) => item.entityId === id || item.details.includes(id)),
    claims: store.claims.filter((item) => item.applicationId === id),
  });
}

export function getDashboardAnalytics(): DashboardAnalytics {
  const store = getStore();
  const totalApplications = store.applications.length;
  const approvals = store.applications.filter((application) =>
    ["Approved", "Auto Approved"].includes(application.status),
  ).length;
  const autoApproved = store.applications.filter(
    (application) => application.status === "Auto Approved",
  ).length;
  const avgScore =
    store.scores.reduce((total, score) => total + score.overallScore, 0) /
    Math.max(store.scores.length, 1);
  const avgTurnaround =
    store.underwriters.reduce(
      (total, underwriter) => total + underwriter.avgTurnaroundHours,
      0,
    ) / Math.max(store.underwriters.length, 1);

  const riskDistribution = ([
    "High Risk",
    "Medium Risk",
    "Low Risk",
    "Auto Approved",
  ] as const).map((category) => {
    const applications = store.applications.filter(
      (application) => application.queueCategory === category,
    );
    return {
      category,
      count: applications.length,
      premium: applications.reduce(
        (total, application) =>
          total +
          computePremium(
            application,
            store.scores.find((score) => score.applicationId === application.id)?.overallScore ?? 40,
          ),
        0,
      ),
    };
  });

  const queueSummary = riskDistribution.map((entry) => {
    const scores = store.scores.filter((score) =>
      store.applications.some(
        (application) =>
          application.id === score.applicationId && application.queueCategory === entry.category,
      ),
    );
    const avg =
      scores.reduce((total, score) => total + score.overallScore, 0) /
      Math.max(scores.length, 1);

    return {
      category: entry.category,
      count: entry.count,
      avgScore: Math.round(avg),
    };
  });

  const approvalTrend = Array.from({ length: 6 }).map((_, index) => {
    const periodDate = subMonths(DEMO_NOW, 5 - index);
    const label = format(periodDate, "MMM");
    return {
      period: label,
      submissions: 12 + index * 2 + (index % 2 === 0 ? 3 : 0),
      approvals: 8 + index * 2,
      avgScore: 58 - index * 3,
    };
  });

  return {
    kpis: [
      {
        label: "Submission throughput",
        value: `${totalApplications} apps`,
        delta: "+18%",
        description: "Weekly intake volume across carrier and MGA channels",
      },
      {
        label: "Approval rate",
        value: `${Math.round((approvals / Math.max(totalApplications, 1)) * 100)}%`,
        delta: "+6 pts",
        description: "Manual and automated approvals in current operating window",
      },
      {
        label: "Auto-approved",
        value: `${autoApproved}`,
        delta: "+11%",
        description: "Policies cleared by straight-through decisioning rules",
      },
      {
        label: "Average turnaround",
        value: `${Math.round(avgTurnaround)} hrs`,
        delta: "-4 hrs",
        description: "Median underwriter completion time from intake to decision",
      },
    ],
    riskDistribution,
    approvalTrend,
    productivity: store.underwriters.map((underwriter) => ({
      underwriter: underwriter.name,
      activeCases: underwriter.activeCases,
      turnaroundHours: underwriter.avgTurnaroundHours,
      approvalRate: underwriter.approvalRate,
    })),
    queueSummary,
    recentAudits: store.audits.slice(0, 6),
    hotAlerts: store.alerts.filter((alert) => alert.status === "open").slice(0, 5),
  };
}

export function getReportsSnapshot(): ReportsSnapshot {
  const store = getStore();
  const portfolioExposure = store.products.map((product) => ({
    line: product.lineOfBusiness,
    exposure: store.policies
      .filter((policy) => policy.productId === product.id)
      .reduce((total, policy) => total + policy.premium, 0),
  }));

  const regionalRisk = ["TX", "FL", "CA", "IL", "OH", "CO"].map((state) => {
    const scores = store.scores.filter((score) =>
      store.applications.some(
        (application) =>
          application.id === score.applicationId && application.state === state,
      ),
    );
    return {
      region: state,
      avgScore: Math.round(
        scores.reduce((total, score) => total + score.overallScore, 0) /
          Math.max(scores.length, 1),
      ),
    };
  });

  return {
    reports: clone(store.reports),
    portfolioExposure,
    regionalRisk,
  };
}

export function getAdminSnapshot(): AdminSnapshot {
  const store = getStore();
  return {
    settings: clone(store.adminSettings),
    models: clone(store.models),
    integrations: clone(store.integrations),
    rules: clone(store.rules),
    alerts: clone(store.alerts.slice(0, 6)),
    auditCount: store.audits.length,
  };
}

export function createApplicationRecord(
  payload: Omit<
    Application,
    | "id"
    | "customerId"
    | "status"
    | "queueCategory"
    | "submittedAt"
    | "lastUpdatedAt"
    | "fraudFlags"
    | "autoApprovalEligible"
    | "assignedUnderwriterId"
  > & {
    productId: string;
    requestedDocuments: DocumentType[];
  },
  actor: SessionUser,
) {
  const store = getStore();
  const customer = {
    id: nextId("cust"),
    name: payload.businessName,
    brokerName: payload.brokerName,
    industry: payload.industry,
    geography: `${payload.propertyAddress.split(",").slice(-2).join(",").trim()}`,
    revenue: payload.revenue,
    email: `${payload.businessName.toLowerCase().replace(/\s+/g, ".")}@demo-account.io`,
    createdAt: new Date().toISOString(),
  };

  store.customers.unshift(customer);

  const assignedUnderwriterId =
    payload.revenue > 10_000_000 || payload.riskFactors.includes("Coastal wind exposure")
      ? store.underwriters[1]?.id ?? store.underwriters[0].id
      : store.underwriters[0].id;

  const application: Application = {
    id: nextId("app"),
    customerId: customer.id,
    productId: payload.productId,
    businessName: payload.businessName,
    brokerName: payload.brokerName,
    industry: payload.industry,
    propertyAddress: payload.propertyAddress,
    state: payload.state,
    revenue: payload.revenue,
    employeeCount: payload.employeeCount,
    coverageRequested: payload.coverageRequested,
    claimsCount: payload.claimsCount,
    claimsAmount: payload.claimsAmount,
    riskFactors: payload.riskFactors,
    geographicRisk: payload.geographicRisk,
    financialHealth: payload.financialHealth,
    status: "Submitted",
    queueCategory: "Medium Risk",
    assignedUnderwriterId,
    requestedDocuments: payload.requestedDocuments,
    submittedAt: new Date().toISOString(),
    lastUpdatedAt: new Date().toISOString(),
    sourceChannel: payload.sourceChannel,
    notes: payload.notes,
    fraudFlags: [],
    autoApprovalEligible: false,
  };

  store.applications.unshift(application);
  addAudit(
    store,
    "application",
    application.id,
    "application.created",
    actor,
    `${actor.name} created ${application.businessName}.`,
    application.submittedAt,
  );

  const assessment = calculateRiskAssessment(application, []);
  const triggeredRules = evaluateRules(application, assessment, [], store.rules);
  application.queueCategory = triggeredRules.some((rule) => rule.action === "flag_high_risk")
    ? "High Risk"
    : triggeredRules.some((rule) => rule.action === "auto_approve") || assessment.autoApprovalEligible
      ? "Auto Approved"
      : assessment.queueCategory;
  application.autoApprovalEligible = application.queueCategory === "Auto Approved";
  application.fraudFlags = assessment.fraudFlags;
  application.status = application.autoApprovalEligible ? "Auto Approved" : "Pending Documents";

  store.scores.unshift({
    id: nextId("score"),
    applicationId: application.id,
    overallScore: assessment.riskScore,
    riskCategory: assessment.riskCategory,
    claimProbability: Math.round(assessment.claimProbability),
    fraudScore: assessment.fraudScore,
    explanation: assessment.explanation,
    confidence: assessment.confidence,
    modelId: store.adminSettings.activeModelId,
    createdAt: application.submittedAt,
  });

  store.risks.unshift({
    id: nextId("risk"),
    applicationId: application.id,
    geographicScore: assessment.geographicScore,
    propertyScore: assessment.propertyScore,
    claimsScore: assessment.claimsScore,
    financialScore: assessment.financialScore,
    modelId: store.adminSettings.activeModelId,
    keyDrivers: application.riskFactors,
    createdAt: application.submittedAt,
  });

  if (application.queueCategory === "High Risk") {
    addAlert(
      store,
      "High-risk application submitted",
      `${application.businessName} requires urgent underwriter review.`,
      "critical",
      application.id,
      application.submittedAt,
    );
  } else {
    addAlert(
      store,
      "Documents pending",
      `${application.businessName} needs document uploads before decisioning.`,
      "warning",
      application.id,
      application.submittedAt,
    );
  }

  upsertWorkflow(store, application.id);

  if (application.autoApprovalEligible) {
    applyDecision(
      store,
      application.id,
      "approve",
      "Auto-approved under configured straight-through rules.",
      SYSTEM_ACTOR,
      application.submittedAt,
    );
  }

  emitEvent(store, "application.created", application.id);
  syncUnderwriterMetrics(store);
  return getApplicationDetail(application.id);
}

export function createDocumentRecord(
  applicationId: string,
  type: DocumentType,
  fileName: string,
  text: string,
  actor: SessionUser,
) {
  const store = getStore();
  const application = store.applications.find((item) => item.id === applicationId);
  if (!application) {
    throw new Error("Application not found");
  }

  const analysis = analyzeDocumentText(text, type);
  const document: DocumentRecord = {
    id: nextId("doc"),
    applicationId,
    type,
    fileName,
    extractedFields: analysis.extractedFields,
    summary: analysis.summary,
    confidence: analysis.confidence,
    anomalies: analysis.anomalies,
    uploadedAt: new Date().toISOString(),
  };

  store.documents.unshift(document);
  application.lastUpdatedAt = document.uploadedAt;

  const refreshedDocuments = store.documents.filter((item) => item.applicationId === applicationId);
  const assessment = calculateRiskAssessment(application, refreshedDocuments);
  const score = store.scores.find((item) => item.applicationId === applicationId);
  const risk = store.risks.find((item) => item.applicationId === applicationId);

  if (score) {
    score.overallScore = assessment.riskScore;
    score.riskCategory = assessment.riskCategory;
    score.claimProbability = Math.round(assessment.claimProbability);
    score.fraudScore = assessment.fraudScore;
    score.explanation = assessment.explanation;
    score.confidence = assessment.confidence;
    score.createdAt = document.uploadedAt;
  }

  if (risk) {
    risk.geographicScore = assessment.geographicScore;
    risk.propertyScore = assessment.propertyScore;
    risk.claimsScore = assessment.claimsScore;
    risk.financialScore = assessment.financialScore;
    risk.keyDrivers = application.riskFactors;
    risk.createdAt = document.uploadedAt;
  }

  const triggeredRules = evaluateRules(application, assessment, refreshedDocuments, store.rules);
  application.queueCategory = triggeredRules.some((rule) => rule.action === "flag_high_risk")
    ? "High Risk"
    : triggeredRules.some((rule) => rule.action === "auto_approve") || assessment.autoApprovalEligible
      ? "Auto Approved"
      : assessment.queueCategory;
  application.autoApprovalEligible = application.queueCategory === "Auto Approved";
  application.fraudFlags = assessment.fraudFlags;

  if (
    application.status === "Pending Documents" &&
    refreshedDocuments.length >= getRequiredDocuments(application).length
  ) {
    application.status = application.autoApprovalEligible ? "Auto Approved" : "In Review";
  }

  addAudit(
    store,
    "document",
    document.id,
    "document.processed",
    actor,
    `${actor.name} uploaded ${fileName} for ${application.businessName}.`,
    document.uploadedAt,
  );
  emitEvent(store, "document.processed", document.id);
  upsertWorkflow(store, applicationId);
  syncUnderwriterMetrics(store);
  return document;
}

export function createRuleRecord(
  payload: Pick<UnderwritingRule, "name" | "description" | "action" | "priority" | "conditions">,
  actor: SessionUser,
) {
  const store = getStore();
  const rule: UnderwritingRule = {
    id: nextId("rule"),
    name: payload.name,
    description: payload.description,
    action: payload.action,
    priority: payload.priority,
    conditions: payload.conditions,
    status: "active",
    updatedAt: new Date().toISOString(),
  };

  store.rules.unshift(rule);
  addAudit(
    store,
    "rule",
    rule.id,
    "rule.updated",
    actor,
    `${actor.name} created rule ${rule.name}.`,
    rule.updatedAt,
  );
  emitEvent(store, "rule.updated", rule.id);
  return clone(rule);
}

export function createDecisionRecord(
  applicationId: string,
  outcome: DecisionOutcome,
  reason: string,
  actor: SessionUser,
) {
  const store = getStore();
  const decision = applyDecision(store, applicationId, outcome, reason, actor);
  syncUnderwriterMetrics(store);
  return clone(decision);
}

export function createGenericRecord(
  resource: Exclude<ResourceName, "applications" | "documents" | "rules" | "decisions">,
  payload: Record<string, unknown>,
  actor: SessionUser,
) {
  const store = getStore();
  const record = {
    id: nextId(resource.slice(0, 3)),
    ...payload,
  };

  const collection = store[resource] as unknown as Array<Record<string, unknown>>;
  collection.unshift(record);
  addAudit(
    store,
    resource,
    String(record.id),
    `${resource}.created`,
    actor,
    `${actor.name} created a ${resource} record.`,
  );
  return clone(record);
}

export function updateGenericRecord(
  resource: ResourceName,
  id: string,
  payload: Record<string, unknown>,
  actor: SessionUser,
) {
  const store = getStore();
  const collection = store[resource] as unknown as Array<Record<string, unknown>>;
  const recordIndex = collection.findIndex((item) => item.id === id);

  if (recordIndex === -1) {
    return null;
  }

  const updated = {
    ...collection[recordIndex],
    ...payload,
    id,
  };
  collection[recordIndex] = updated;
  addAudit(
    store,
    resource,
    id,
    `${resource}.updated`,
    actor,
    `${actor.name} updated ${resource} ${id}.`,
  );

  if (resource === "applications") {
    const application = updated as unknown as Application;
    application.lastUpdatedAt = new Date().toISOString();
    upsertWorkflow(store, id);
  }

  syncUnderwriterMetrics(store);
  return clone(updated);
}

export function deleteGenericRecord(
  resource: ResourceName,
  id: string,
  actor: SessionUser,
) {
  const store = getStore();
  const collection = store[resource] as Array<{ id: string }>;
  const existing = collection.find((item) => item.id === id);

  if (!existing) {
    return false;
  }

  const updatedCollection = collection.filter((item) => item.id !== id);
  (store as unknown as Record<ResourceName, unknown[]>)[resource] = updatedCollection;
  addAudit(
    store,
    resource,
    id,
    `${resource}.deleted`,
    actor,
    `${actor.name} deleted ${resource} ${id}.`,
  );
  syncUnderwriterMetrics(store);
  return true;
}
