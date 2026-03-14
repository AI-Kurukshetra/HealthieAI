import {
  Application,
  DocumentAnalysisResult,
  DocumentRecord,
  EvaluatedRule,
  QueueCategory,
  RiskAssessmentResult,
  RiskCategory,
  RuleCondition,
  UnderwritingRule,
} from "@/lib/types";

const STATE_RISK_INDEX: Record<string, number> = {
  CA: 0.74,
  CO: 0.41,
  FL: 0.89,
  IL: 0.48,
  NY: 0.53,
  OH: 0.39,
  TX: 0.66,
  WA: 0.35,
};

const RISK_FACTOR_WEIGHTS: Record<string, number> = {
  "Aging roof": 13,
  "Ammonia refrigeration": 14,
  "Biological samples": 6,
  "Cold storage equipment": 6,
  "Coastal wind exposure": 16,
  "Equipment aging": 10,
  "Hazardous materials": 17,
  "High cargo turnover": 8,
  "Hospitality occupancy": 9,
  "Outdated electrical": 15,
  "Sprinkler impairment": 14,
  "Temperature controlled": 5,
  "Wildfire fringe": 13,
  "Welding operations": 12,
};

const DEFAULT_REQUIRED_DOCUMENTS = [
  "inspection_report",
  "financial_statement",
  "property_schedule",
  "loss_runs",
] as const;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function getRiskCategory(score: number): RiskCategory {
  if (score <= 35) {
    return "Low";
  }

  if (score <= 70) {
    return "Medium";
  }

  return "High";
}

function getQueueCategory(score: number, autoApprovalEligible: boolean): QueueCategory {
  if (autoApprovalEligible) {
    return "Auto Approved";
  }

  if (score <= 35) {
    return "Low Risk";
  }

  if (score <= 70) {
    return "Medium Risk";
  }

  return "High Risk";
}

function evaluateCondition(
  condition: RuleCondition,
  context: Record<string, string | number | boolean | string[]>,
) {
  const left = context[condition.field];
  const right = condition.value;

  switch (condition.operator) {
    case "lt":
      return Number(left) < Number(right);
    case "lte":
      return Number(left) <= Number(right);
    case "gt":
      return Number(left) > Number(right);
    case "gte":
      return Number(left) >= Number(right);
    case "eq":
      return String(left) === String(right);
    case "contains":
      return Array.isArray(left)
        ? left.includes(String(right))
        : String(left).includes(String(right));
    case "not_contains":
      return Array.isArray(left)
        ? !left.includes(String(right))
        : !String(left).includes(String(right));
    default:
      return false;
  }
}

export function evaluateRules(
  application: Application,
  assessment: Pick<RiskAssessmentResult, "riskScore" | "fraudScore">,
  documents: DocumentRecord[],
  rules: UnderwritingRule[],
) {
  const requiredDocuments = application.requestedDocuments.length
    ? application.requestedDocuments
    : [...DEFAULT_REQUIRED_DOCUMENTS];
  const context = {
    revenue: application.revenue,
    claimsCount: application.claimsCount,
    claimsAmount: application.claimsAmount,
    score: assessment.riskScore,
    fraudScore: assessment.fraudScore,
    employeeCount: application.employeeCount,
    state: application.state,
    riskFactors: application.riskFactors,
    documentsComplete: documents.length >= requiredDocuments.length,
    coverageRequested: application.coverageRequested,
  };

  return rules
    .filter((rule) => rule.status === "active")
    .sort((left, right) => right.priority - left.priority)
    .flatMap((rule) => {
      const matches = rule.conditions.every((condition) =>
        evaluateCondition(condition, context),
      );

      if (!matches) {
        return [];
      }

      const actionLabels: Record<UnderwritingRule["action"], string> = {
        auto_approve: "Rule triggered auto-approval path",
        flag_high_risk: "Rule escalated the application to high-risk review",
        request_documents: "Rule requested additional evidence before decisioning",
        route_senior_underwriter: "Rule routed the case to a senior underwriter",
      };

      const evaluated: EvaluatedRule = {
        ruleId: rule.id,
        action: rule.action,
        reason: `${rule.name}: ${actionLabels[rule.action]}`,
      };

      return [evaluated];
    });
}

export function calculateRiskAssessment(
  application: Application,
  documents: DocumentRecord[],
) {
  const geographicScore = Math.round(
    clamp((STATE_RISK_INDEX[application.state] ?? 0.46) * 24, 5, 24),
  );

  const propertyScore = Math.round(
    clamp(
      application.riskFactors.reduce(
        (total, factor) => total + (RISK_FACTOR_WEIGHTS[factor] ?? 7),
        0,
      ) / 3.2,
      6,
      28,
    ),
  );

  const claimsScore = Math.round(
    clamp(
      application.claimsCount * 7 + application.claimsAmount / 85_000,
      2,
      26,
    ),
  );

  const financialHealthAdjustment =
    application.financialHealth === "Strong"
      ? 2
      : application.financialHealth === "Stable"
        ? 7
        : 13;
  const coveragePressure = application.coverageRequested / Math.max(application.revenue, 1);
  const financialScore = Math.round(
    clamp(financialHealthAdjustment + coveragePressure * 8, 3, 22),
  );

  const baseScore = Math.round(
    clamp(
      8 +
        geographicScore +
        propertyScore +
        claimsScore +
        financialScore -
        Math.min(documents.length, 4) * 2,
      0,
      100,
    ),
  );

  const fraudFlags: string[] = [];
  let fraudScore = 8;

  if (application.coverageRequested > application.revenue * 1.75) {
    fraudFlags.push("Requested limits materially exceed stated revenue.");
    fraudScore += 16;
  }

  if (application.employeeCount < 15 && application.revenue > 12_000_000) {
    fraudFlags.push("Revenue-to-headcount ratio is inconsistent with peer cohort.");
    fraudScore += 14;
  }

  if (application.claimsCount === 0 && application.riskFactors.includes("Hazardous materials")) {
    fraudFlags.push("Loss history appears unusually clean given the stated hazard class.");
    fraudScore += 10;
  }

  if (documents.length < 2) {
    fraudFlags.push("Sparse documentation reduced confidence in application quality.");
    fraudScore += 8;
  }

  const claimProbability = clamp(
    baseScore * 0.74 + application.claimsCount * 4.2 - documents.length * 1.5,
    8,
    94,
  );

  const explanation = [
    `Geographic exposure contributed ${geographicScore} points based on ${application.state} catastrophe and litigation trends.`,
    `Property and operational hazards contributed ${propertyScore} points across ${application.riskFactors.length} flagged factors.`,
    `Prior claims activity contributed ${claimsScore} points from ${application.claimsCount} reported losses and ${application.claimsAmount.toLocaleString()} in loss activity.`,
    `Financial resilience contributed ${financialScore} points given ${application.financialHealth.toLowerCase()} financial health and requested limit leverage.`,
    documents.length < 4
      ? "Document coverage is incomplete, which lowered confidence and reduced auto-approval eligibility."
      : "Document coverage is sufficient for straight-through processing consideration.",
  ];

  const confidence = clamp(94 - fraudScore / 2 - Math.max(0, 4 - documents.length) * 5, 51, 96);
  const riskCategory = getRiskCategory(baseScore);
  const autoApprovalEligible =
    baseScore <= 28 && fraudScore <= 20 && documents.length >= 4;
  const queueCategory = getQueueCategory(baseScore, autoApprovalEligible);

  const assessment: RiskAssessmentResult = {
    riskScore: baseScore,
    riskCategory,
    claimProbability,
    fraudScore: clamp(Math.round(fraudScore), 0, 100),
    confidence,
    explanation,
    geographicScore,
    propertyScore,
    claimsScore,
    financialScore,
    fraudFlags,
    queueCategory,
    autoApprovalEligible,
  };

  return assessment;
}

export function analyzeDocumentText(
  text: string,
  type: Application["requestedDocuments"][number],
): DocumentAnalysisResult {
  const revenueMatch = text.match(/\$?([\d,.]+)\s*(million|m)?/i);
  const claimsMatch = text.match(/claims?\s*[:\-]?\s*(\d+)/i);
  const sprinkler = /sprinkler/i.test(text);
  const anomalies: string[] = [];

  if (/unsigned|draft/i.test(text)) {
    anomalies.push("Document appears unsigned or draft, reducing reliability.");
  }

  if (/estimate only|unaudited/i.test(text)) {
    anomalies.push("Financial values are marked as estimates.");
  }

  if (/missing schedule|appendix unavailable/i.test(text)) {
    anomalies.push("Supporting schedule references are missing.");
  }

  const extractedFields: Record<string, string | number | boolean> = {
    documentType: type,
    sprinklerPresent: sprinkler,
  };

  if (revenueMatch?.[1]) {
    const rawRevenue = Number(revenueMatch[1].replace(/,/g, ""));
    extractedFields.reportedRevenue = revenueMatch[2]
      ? rawRevenue * 1_000_000
      : rawRevenue;
  }

  if (claimsMatch?.[1]) {
    extractedFields.reportedClaims = Number(claimsMatch[1]);
  }

  const summary = `AI extracted ${Object.keys(extractedFields).length} structured fields from the ${type.replaceAll("_", " ")} and flagged ${anomalies.length} review items.`;

  return {
    summary,
    confidence: clamp(92 - anomalies.length * 11, 55, 95),
    extractedFields,
    anomalies,
  };
}
