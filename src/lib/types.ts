export type RiskCategory = "Low" | "Medium" | "High";
export type QueueCategory =
  | "High Risk"
  | "Medium Risk"
  | "Low Risk"
  | "Auto Approved";
export type ApplicationStatus =
  | "Submitted"
  | "In Review"
  | "Pending Documents"
  | "Approved"
  | "Rejected"
  | "Auto Approved";
export type WorkflowStage =
  | "Intake"
  | "Scoring"
  | "Review"
  | "Pending Docs"
  | "Decision"
  | "Issued";
export type DecisionOutcome = "approve" | "reject" | "request_more_info";
export type DocumentType =
  | "inspection_report"
  | "financial_statement"
  | "property_schedule"
  | "loss_runs";
export type AlertSeverity = "info" | "warning" | "critical" | "success";
export type RuleAction =
  | "flag_high_risk"
  | "route_senior_underwriter"
  | "request_documents"
  | "auto_approve";
export type RuleOperator =
  | "lt"
  | "lte"
  | "gt"
  | "gte"
  | "eq"
  | "contains"
  | "not_contains";
export type RuleField =
  | "revenue"
  | "claimsCount"
  | "claimsAmount"
  | "score"
  | "fraudScore"
  | "employeeCount"
  | "state"
  | "riskFactors"
  | "documentsComplete"
  | "coverageRequested";
export type ResourceName =
  | "applications"
  | "customers"
  | "products"
  | "policies"
  | "risks"
  | "scores"
  | "decisions"
  | "documents"
  | "underwriters"
  | "teams"
  | "rules"
  | "workflows"
  | "models"
  | "claims"
  | "audits"
  | "alerts"
  | "reports"
  | "performanceMetrics"
  | "integrations";

export interface SessionUser {
  id: string;
  name: string;
  role: "underwriter" | "executive" | "admin";
  teamId: string;
  email: string;
  title: string;
}

export interface Customer {
  id: string;
  name: string;
  brokerName: string;
  industry: string;
  geography: string;
  revenue: number;
  email: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  lineOfBusiness: string;
  appetite: string;
  autoApprovalThreshold: number;
  defaultPremium: number;
}

export interface Application {
  id: string;
  customerId: string;
  productId: string;
  businessName: string;
  brokerName: string;
  industry: string;
  propertyAddress: string;
  state: string;
  revenue: number;
  employeeCount: number;
  coverageRequested: number;
  claimsCount: number;
  claimsAmount: number;
  riskFactors: string[];
  geographicRisk: string;
  financialHealth: "Strong" | "Stable" | "Constrained";
  status: ApplicationStatus;
  queueCategory: QueueCategory;
  assignedUnderwriterId: string;
  requestedDocuments: DocumentType[];
  submittedAt: string;
  lastUpdatedAt: string;
  sourceChannel: "Broker" | "Agent" | "Direct";
  notes: string;
  fraudFlags: string[];
  autoApprovalEligible: boolean;
}

export interface Policy {
  id: string;
  applicationId: string;
  customerId: string;
  productId: string;
  premium: number;
  status: "Active" | "Declined" | "Quoted";
  inceptionDate: string;
  expirationDate: string;
}

export interface Claim {
  id: string;
  applicationId: string;
  lossDate: string;
  claimType: string;
  paidAmount: number;
  status: "Open" | "Closed";
}

export interface RiskProfile {
  id: string;
  applicationId: string;
  geographicScore: number;
  propertyScore: number;
  claimsScore: number;
  financialScore: number;
  modelId: string;
  keyDrivers: string[];
  createdAt: string;
}

export interface RiskScore {
  id: string;
  applicationId: string;
  overallScore: number;
  riskCategory: RiskCategory;
  claimProbability: number;
  fraudScore: number;
  explanation: string[];
  confidence: number;
  modelId: string;
  createdAt: string;
}

export interface Decision {
  id: string;
  applicationId: string;
  outcome: DecisionOutcome;
  reason: string;
  actorId: string;
  actorName: string;
  createdAt: string;
}

export interface DocumentRecord {
  id: string;
  applicationId: string;
  type: DocumentType;
  fileName: string;
  extractedFields: Record<string, string | number | boolean>;
  summary: string;
  confidence: number;
  anomalies: string[];
  uploadedAt: string;
}

export interface Underwriter {
  id: string;
  name: string;
  email: string;
  title: string;
  teamId: string;
  specialty: string;
  activeCases: number;
  approvalRate: number;
  avgTurnaroundHours: number;
  productivityScore: number;
}

export interface Team {
  id: string;
  name: string;
  focus: string;
  memberIds: string[];
}

export interface RuleCondition {
  field: RuleField;
  operator: RuleOperator;
  value: number | string | boolean;
}

export interface UnderwritingRule {
  id: string;
  name: string;
  description: string;
  status: "active" | "draft";
  conditions: RuleCondition[];
  action: RuleAction;
  priority: number;
  updatedAt: string;
}

export interface Workflow {
  id: string;
  applicationId: string;
  stage: WorkflowStage;
  ownerId: string;
  priority: "Low" | "Medium" | "High";
  slaHours: number;
  updatedAt: string;
}

export interface ModelDefinition {
  id: string;
  name: string;
  version: string;
  description: string;
  accuracy: number;
  driftStatus: "stable" | "watch" | "retrain";
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  actorId: string;
  actorName: string;
  details: string;
  createdAt: string;
}

export interface Alert {
  id: string;
  applicationId?: string;
  title: string;
  description: string;
  severity: AlertSeverity;
  status: "open" | "acknowledged" | "resolved";
  createdAt: string;
}

export interface Report {
  id: string;
  name: string;
  period: string;
  status: "ready" | "running";
  generatedAt: string;
  highlights: string[];
}

export interface PerformanceMetric {
  id: string;
  underwriterId: string;
  metric: string;
  unit: string;
  value: number;
  capturedAt: string;
}

export interface WebhookIntegration {
  id: string;
  name: string;
  endpoint: string;
  eventTypes: string[];
  status: "active" | "paused";
  lastDeliveryAt: string;
}

export interface AdminSettings {
  automationThreshold: number;
  fraudThreshold: number;
  documentSlaHours: number;
  activeModelId: string;
  webhookSigningSecretPreview: string;
}

export interface ResourceCollections {
  applications: Application[];
  customers: Customer[];
  products: Product[];
  policies: Policy[];
  risks: RiskProfile[];
  scores: RiskScore[];
  decisions: Decision[];
  documents: DocumentRecord[];
  underwriters: Underwriter[];
  teams: Team[];
  rules: UnderwritingRule[];
  workflows: Workflow[];
  models: ModelDefinition[];
  claims: Claim[];
  audits: AuditLog[];
  alerts: Alert[];
  reports: Report[];
  performanceMetrics: PerformanceMetric[];
  integrations: WebhookIntegration[];
}

export interface DemoStore extends ResourceCollections {
  adminSettings: AdminSettings;
}

export interface RiskAssessmentResult {
  riskScore: number;
  riskCategory: RiskCategory;
  claimProbability: number;
  fraudScore: number;
  confidence: number;
  explanation: string[];
  geographicScore: number;
  propertyScore: number;
  claimsScore: number;
  financialScore: number;
  fraudFlags: string[];
  queueCategory: QueueCategory;
  autoApprovalEligible: boolean;
}

export interface EvaluatedRule {
  ruleId: string;
  action: RuleAction;
  reason: string;
}

export interface DocumentAnalysisResult {
  summary: string;
  confidence: number;
  extractedFields: Record<string, string | number | boolean>;
  anomalies: string[];
}

export interface ApplicationDetail {
  application: Application;
  customer?: Customer;
  product?: Product;
  score?: RiskScore;
  risk?: RiskProfile;
  workflow?: Workflow;
  documents: DocumentRecord[];
  decisions: Decision[];
  audits: AuditLog[];
  claims: Claim[];
}

export interface KpiCard {
  label: string;
  value: string;
  delta: string;
  description: string;
}

export interface DashboardAnalytics {
  kpis: KpiCard[];
  riskDistribution: Array<{ category: QueueCategory; count: number; premium: number }>;
  approvalTrend: Array<{ period: string; submissions: number; approvals: number; avgScore: number }>;
  productivity: Array<{
    underwriter: string;
    activeCases: number;
    turnaroundHours: number;
    approvalRate: number;
  }>;
  queueSummary: Array<{ category: QueueCategory; count: number; avgScore: number }>;
  recentAudits: AuditLog[];
  hotAlerts: Alert[];
}

export interface ReportsSnapshot {
  reports: Report[];
  portfolioExposure: Array<{ line: string; exposure: number }>;
  regionalRisk: Array<{ region: string; avgScore: number }>;
}

export interface AdminSnapshot {
  settings: AdminSettings;
  models: ModelDefinition[];
  integrations: WebhookIntegration[];
  rules: UnderwritingRule[];
  alerts: Alert[];
  auditCount: number;
}

export interface ApiEnvelope<T> {
  data: T;
  meta?: Record<string, string | number | boolean | null>;
}
