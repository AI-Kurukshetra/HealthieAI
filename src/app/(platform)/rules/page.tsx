"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Waypoints } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { UnderwritingRule } from "@/lib/types";

export default function RulesPage() {
  const queryClient = useQueryClient();
  const rulesQuery = useQuery({
    queryKey: ["rules"],
    queryFn: () => apiFetch<UnderwritingRule[]>("/api/rules"),
  });

  const [form, setForm] = useState({
    name: "Revenue and claims escalation",
    description: "Flag risks with loss-heavy history relative to size.",
    action: "flag_high_risk",
    priority: "8",
    conditionOneField: "revenue",
    conditionOneOperator: "lt",
    conditionOneValue: "1000000",
    conditionTwoField: "claimsCount",
    conditionTwoOperator: "gt",
    conditionTwoValue: "2",
  });

  const mutation = useMutation({
    mutationFn: async () =>
      apiFetch<UnderwritingRule>("/api/rules", {
        method: "POST",
        body: JSON.stringify({
          name: form.name,
          description: form.description,
          action: form.action,
          priority: Number(form.priority),
          conditions: [
            {
              field: form.conditionOneField,
              operator: form.conditionOneOperator,
              value: Number.isNaN(Number(form.conditionOneValue))
                ? form.conditionOneValue
                : Number(form.conditionOneValue),
            },
            {
              field: form.conditionTwoField,
              operator: form.conditionTwoOperator,
              value: Number.isNaN(Number(form.conditionTwoValue))
                ? form.conditionTwoValue
                : Number(form.conditionTwoValue),
            },
          ],
        }),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["rules"] });
    },
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_420px]">
      <Card className="surface data-grid">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-primary/10 p-3 text-primary">
              <Waypoints className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>Rule engine</CardTitle>
              <CardDescription>
                Configure underwriting automation without touching code.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Rule name</label>
              <Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Action</label>
              <Select value={form.action} onChange={(event) => setForm({ ...form, action: event.target.value })}>
                <option value="flag_high_risk">Flag high risk</option>
                <option value="route_senior_underwriter">Route to senior underwriter</option>
                <option value="request_documents">Request documents</option>
                <option value="auto_approve">Auto approve</option>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Description</label>
            <Textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          </div>

          <div className="rounded-[26px] border border-border/60 bg-muted/25 p-5">
            <p className="font-medium">Visual builder</p>
            <div className="mt-4 grid gap-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <Select value={form.conditionOneField} onChange={(event) => setForm({ ...form, conditionOneField: event.target.value })}>
                  <option value="revenue">Revenue</option>
                  <option value="claimsCount">Claims count</option>
                  <option value="claimsAmount">Claims amount</option>
                  <option value="score">Risk score</option>
                  <option value="fraudScore">Fraud score</option>
                  <option value="documentsComplete">Documents complete</option>
                </Select>
                <Select value={form.conditionOneOperator} onChange={(event) => setForm({ ...form, conditionOneOperator: event.target.value })}>
                  <option value="lt">less than</option>
                  <option value="lte">less than or equal</option>
                  <option value="gt">greater than</option>
                  <option value="gte">greater than or equal</option>
                  <option value="eq">equal to</option>
                </Select>
                <Input value={form.conditionOneValue} onChange={(event) => setForm({ ...form, conditionOneValue: event.target.value })} />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <Select value={form.conditionTwoField} onChange={(event) => setForm({ ...form, conditionTwoField: event.target.value })}>
                  <option value="claimsCount">Claims count</option>
                  <option value="revenue">Revenue</option>
                  <option value="claimsAmount">Claims amount</option>
                  <option value="score">Risk score</option>
                  <option value="fraudScore">Fraud score</option>
                  <option value="state">State</option>
                </Select>
                <Select value={form.conditionTwoOperator} onChange={(event) => setForm({ ...form, conditionTwoOperator: event.target.value })}>
                  <option value="gt">greater than</option>
                  <option value="gte">greater than or equal</option>
                  <option value="lt">less than</option>
                  <option value="lte">less than or equal</option>
                  <option value="eq">equal to</option>
                </Select>
                <Input value={form.conditionTwoValue} onChange={(event) => setForm({ ...form, conditionTwoValue: event.target.value })} />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Priority</label>
              <Input type="number" value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })} />
            </div>
            <Button className="mt-7" onClick={() => mutation.mutate()} disabled={mutation.isPending}>
              {mutation.isPending ? "Saving..." : "Create rule"}
            </Button>
          </div>
          {mutation.error ? (
            <p className="text-sm text-destructive">{mutation.error.message}</p>
          ) : null}
        </CardContent>
      </Card>

      <Card className="surface">
        <CardHeader>
          <CardTitle>Active underwriting rules</CardTitle>
          <CardDescription>Current logic shaping automation and case routing.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {rulesQuery.data?.map((rule) => (
            <div key={rule.id} className="rounded-[24px] border border-border/60 bg-white/80 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-medium">{rule.name}</p>
                <Badge variant="outline">P{rule.priority}</Badge>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{rule.description}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge>{rule.action.replaceAll("_", " ")}</Badge>
                {rule.conditions.map((condition, index) => (
                  <Badge key={`${rule.id}-${condition.field}-${index}`} variant="muted">
                    {condition.field} {condition.operator} {String(condition.value)}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
