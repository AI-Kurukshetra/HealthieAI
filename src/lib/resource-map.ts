import { ResourceName } from "@/lib/types";

const resourceMap: Record<string, ResourceName> = {
  applications: "applications",
  alerts: "alerts",
  audits: "audits",
  claims: "claims",
  customers: "customers",
  decisions: "decisions",
  documents: "documents",
  integrations: "integrations",
  models: "models",
  performance_metrics: "performanceMetrics",
  policies: "policies",
  products: "products",
  reports: "reports",
  risks: "risks",
  rules: "rules",
  scores: "scores",
  teams: "teams",
  underwriters: "underwriters",
  workflows: "workflows",
};

export function getMappedResource(resource: string) {
  return resourceMap[resource] ?? null;
}
