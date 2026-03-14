"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { documentTypeLabels, riskFactorCatalog } from "@/lib/catalog";
import { ApplicationDetail, Product } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

export default function NewApplicationPage() {
  const router = useRouter();
  const productsQuery = useQuery({
    queryKey: ["products"],
    queryFn: () => apiFetch<Product[]>("/api/products"),
  });
  const [selectedRiskFactors, setSelectedRiskFactors] = useState<string[]>([
    "Equipment aging",
    "High cargo turnover",
  ]);
  const [requestedDocuments, setRequestedDocuments] = useState<string[]>([
    "inspection_report",
    "financial_statement",
    "property_schedule",
    "loss_runs",
  ]);
  const [form, setForm] = useState({
    businessName: "Atlas Digital Warehousing",
    brokerName: "Foundry MGA",
    industry: "Logistics",
    propertyAddress: "5400 Westpark Dr, Houston, TX",
    state: "TX",
    revenue: "4200000",
    employeeCount: "48",
    coverageRequested: "3600000",
    claimsCount: "1",
    claimsAmount: "90000",
    geographicRisk: "Coastal-adjacent flood and hail corridor",
    financialHealth: "Stable",
    productId: "",
    sourceChannel: "Broker",
    notes:
      "New middle-market logistics risk with strong controls but elevated accumulation values in peak season.",
  });

  useEffect(() => {
    if (!form.productId && productsQuery.data?.[0]?.id) {
      setForm((current) => ({ ...current, productId: productsQuery.data?.[0]?.id ?? "" }));
    }
  }, [form.productId, productsQuery.data]);

  const mutation = useMutation({
    mutationFn: async () =>
      apiFetch<ApplicationDetail>("/api/applications", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          revenue: Number(form.revenue),
          employeeCount: Number(form.employeeCount),
          coverageRequested: Number(form.coverageRequested),
          claimsCount: Number(form.claimsCount),
          claimsAmount: Number(form.claimsAmount),
          riskFactors: selectedRiskFactors,
          requestedDocuments,
        }),
      }),
    onSuccess: (detail) => {
      router.push(`/applications/${detail.application.id}`);
    },
  });

  function toggleValue(currentValues: string[], value: string) {
    return currentValues.includes(value)
      ? currentValues.filter((entry) => entry !== value)
      : [...currentValues, value];
  }

  const selectedProduct = productsQuery.data?.find((product) => product.id === form.productId);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_400px]">
      <Card className="surface data-grid">
        <CardHeader>
          <p className="eyebrow">Application Intake System</p>
          <CardTitle className="mt-4 text-3xl">
            Capture a broker submission and push it directly into automated triage.
          </CardTitle>
          <CardDescription className="mt-2 max-w-3xl text-sm leading-7">
            This intake form is wired to the authenticated applications API. New submissions receive instant scoring, workflow routing, and audit logging.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Business name</label>
              <Input value={form.businessName} onChange={(event) => setForm({ ...form, businessName: event.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Broker / MGA</label>
              <Input value={form.brokerName} onChange={(event) => setForm({ ...form, brokerName: event.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Industry</label>
              <Input value={form.industry} onChange={(event) => setForm({ ...form, industry: event.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Product</label>
              <Select value={form.productId} onChange={(event) => setForm({ ...form, productId: event.target.value })}>
                {productsQuery.data?.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-medium">Property address</label>
              <Input value={form.propertyAddress} onChange={(event) => setForm({ ...form, propertyAddress: event.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">State</label>
              <Input maxLength={2} value={form.state} onChange={(event) => setForm({ ...form, state: event.target.value.toUpperCase() })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Source channel</label>
              <Select value={form.sourceChannel} onChange={(event) => setForm({ ...form, sourceChannel: event.target.value })}>
                <option value="Broker">Broker</option>
                <option value="Agent">Agent</option>
                <option value="Direct">Direct</option>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Annual revenue</label>
              <Input type="number" value={form.revenue} onChange={(event) => setForm({ ...form, revenue: event.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Employee count</label>
              <Input type="number" value={form.employeeCount} onChange={(event) => setForm({ ...form, employeeCount: event.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Coverage requested</label>
              <Input type="number" value={form.coverageRequested} onChange={(event) => setForm({ ...form, coverageRequested: event.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Claims count</label>
              <Input type="number" value={form.claimsCount} onChange={(event) => setForm({ ...form, claimsCount: event.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Claims incurred</label>
              <Input type="number" value={form.claimsAmount} onChange={(event) => setForm({ ...form, claimsAmount: event.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Financial health</label>
              <Select value={form.financialHealth} onChange={(event) => setForm({ ...form, financialHealth: event.target.value })}>
                <option value="Strong">Strong</option>
                <option value="Stable">Stable</option>
                <option value="Constrained">Constrained</option>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-medium">Geographic risk context</label>
              <Input value={form.geographicRisk} onChange={(event) => setForm({ ...form, geographicRisk: event.target.value })} />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium">Risk factors</label>
            <div className="flex flex-wrap gap-2">
              {riskFactorCatalog.map((riskFactor) => {
                const selected = selectedRiskFactors.includes(riskFactor);
                return (
                  <button
                    key={riskFactor}
                    type="button"
                    onClick={() => setSelectedRiskFactors((current) => toggleValue(current, riskFactor))}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
                      selected
                        ? "bg-primary text-primary-foreground shadow-panel"
                        : "bg-muted/55 text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {selected ? <Check className="mr-2 inline h-4 w-4" /> : null}
                    {riskFactor}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium">Required submission documents</label>
            <div className="grid gap-3 sm:grid-cols-2">
              {Object.entries(documentTypeLabels).map(([value, label]) => {
                const checked = requestedDocuments.includes(value);
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRequestedDocuments((current) => toggleValue(current, value))}
                    className={`rounded-[22px] border px-4 py-4 text-left transition-all ${
                      checked
                        ? "border-primary/30 bg-primary/10"
                        : "border-border/60 bg-white/70"
                    }`}
                  >
                    <p className="font-medium">{label}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {checked ? "Included in intake packet" : "Will be requested from broker"}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Underwriter notes</label>
            <Textarea value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
          </div>

          <div className="flex flex-wrap gap-3">
            <Button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
              {mutation.isPending ? "Submitting..." : "Submit application"}
            </Button>
            {mutation.error ? (
              <p className="self-center text-sm text-destructive">{mutation.error.message}</p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card className="surface-muted">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <CardTitle>Automation preview</CardTitle>
                <CardDescription>Expected workflow once the application posts.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {[
              "Application lands in the authenticated intake API.",
              "Risk score, fraud signal, and claim probability generate instantly.",
              "Rules check straight-through approval and escalation thresholds.",
              "Queue priority, alerts, audits, and webhooks update automatically.",
            ].map((step, index) => (
              <div key={step} className="flex gap-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {index + 1}
                </div>
                <p className="leading-6 text-muted-foreground">{step}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="surface">
          <CardHeader>
            <CardTitle>Quote packet summary</CardTitle>
            <CardDescription>Structured data that will feed the risk engine.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="rounded-[22px] bg-muted/45 px-4 py-4">
              <p className="font-medium">{form.businessName}</p>
              <p className="mt-1 text-muted-foreground">{form.industry} · {form.state}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[22px] bg-muted/45 px-4 py-4">
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">Revenue</p>
                <p className="mt-2 text-xl font-semibold">{formatCurrency(Number(form.revenue || 0))}</p>
              </div>
              <div className="rounded-[22px] bg-muted/45 px-4 py-4">
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">Coverage requested</p>
                <p className="mt-2 text-xl font-semibold">{formatCurrency(Number(form.coverageRequested || 0))}</p>
              </div>
            </div>
            <div className="rounded-[22px] bg-white/80 px-4 py-4">
              <p className="font-medium">Selected product</p>
              <p className="mt-2 text-muted-foreground">
                {selectedProduct
                  ? `${selectedProduct.name} · ${selectedProduct.lineOfBusiness}`
                  : "Loading product configuration..."}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
