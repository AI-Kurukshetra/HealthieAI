import { z } from "zod";

export const applicationInputSchema = z.object({
  businessName: z.string().min(2),
  brokerName: z.string().min(2),
  industry: z.string().min(2),
  propertyAddress: z.string().min(5),
  state: z.string().min(2).max(2),
  revenue: z.coerce.number().positive(),
  employeeCount: z.coerce.number().int().positive(),
  coverageRequested: z.coerce.number().positive(),
  claimsCount: z.coerce.number().int().min(0),
  claimsAmount: z.coerce.number().min(0),
  riskFactors: z.array(z.string()).default([]),
  geographicRisk: z.string().min(2),
  financialHealth: z.enum(["Strong", "Stable", "Constrained"]),
  productId: z.string().min(2),
  sourceChannel: z.enum(["Broker", "Agent", "Direct"]).default("Broker"),
  notes: z.string().default(""),
  requestedDocuments: z
    .array(
      z.enum([
        "inspection_report",
        "financial_statement",
        "property_schedule",
        "loss_runs",
      ]),
    )
    .default([]),
});

export const decisionInputSchema = z.object({
  applicationId: z.string().min(2),
  outcome: z.enum(["approve", "reject", "request_more_info"]),
  reason: z.string().min(3),
});

export const documentInputSchema = z.object({
  applicationId: z.string().min(2),
  type: z.enum([
    "inspection_report",
    "financial_statement",
    "property_schedule",
    "loss_runs",
  ]),
  fileName: z.string().min(3),
  text: z.string().min(10),
});

export const ruleInputSchema = z.object({
  name: z.string().min(3),
  description: z.string().min(3),
  action: z.enum([
    "flag_high_risk",
    "route_senior_underwriter",
    "request_documents",
    "auto_approve",
  ]),
  priority: z.coerce.number().int().min(1).max(10),
  conditions: z.array(
    z.object({
      field: z.enum([
        "revenue",
        "claimsCount",
        "claimsAmount",
        "score",
        "fraudScore",
        "employeeCount",
        "state",
        "riskFactors",
        "documentsComplete",
        "coverageRequested",
      ]),
      operator: z.enum([
        "lt",
        "lte",
        "gt",
        "gte",
        "eq",
        "contains",
        "not_contains",
      ]),
      value: z.union([z.string(), z.number(), z.boolean()]),
    }),
  ),
});

export const authInputSchema = z.object({
  role: z.enum(["underwriter", "executive", "admin"]).default("underwriter"),
});
