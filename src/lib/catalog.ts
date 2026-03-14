import { AlertSeverity, DocumentType, QueueCategory } from "@/lib/types";

export const riskFactorCatalog = [
  "Aging roof",
  "Ammonia refrigeration",
  "Biological samples",
  "Cold storage equipment",
  "Coastal wind exposure",
  "Equipment aging",
  "Hazardous materials",
  "High cargo turnover",
  "Hospitality occupancy",
  "Outdated electrical",
  "Sprinkler impairment",
  "Temperature controlled",
  "Wildfire fringe",
  "Welding operations",
] as const;

export const documentTypeLabels: Record<DocumentType, string> = {
  inspection_report: "Inspection report",
  financial_statement: "Financial statement",
  property_schedule: "Property schedule",
  loss_runs: "Loss runs",
};

export const queueCategoryStyles: Record<QueueCategory, string> = {
  "Auto Approved": "bg-success/15 text-success",
  "High Risk": "bg-destructive/12 text-destructive",
  "Low Risk": "bg-primary/12 text-primary",
  "Medium Risk": "bg-warning/20 text-foreground",
};

export const alertSeverityStyles: Record<AlertSeverity, string> = {
  critical: "bg-destructive/12 text-destructive",
  info: "bg-primary/12 text-primary",
  success: "bg-success/15 text-success",
  warning: "bg-warning/20 text-foreground",
};
