"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Layers3, Settings2, Webhook } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { apiFetch } from "@/lib/api";
import { AdminSnapshot } from "@/lib/types";

export default function AdminPage() {
  const queryClient = useQueryClient();
  const adminQuery = useQuery({
    queryKey: ["admin"],
    queryFn: () => apiFetch<AdminSnapshot>("/api/admin"),
  });

  const [settings, setSettings] = useState({
    automationThreshold: "28",
    fraudThreshold: "22",
    documentSlaHours: "12",
    activeModelId: "",
  });

  useEffect(() => {
    if (adminQuery.data) {
      setSettings({
        automationThreshold: String(adminQuery.data.settings.automationThreshold),
        fraudThreshold: String(adminQuery.data.settings.fraudThreshold),
        documentSlaHours: String(adminQuery.data.settings.documentSlaHours),
        activeModelId: adminQuery.data.settings.activeModelId,
      });
    }
  }, [adminQuery.data]);

  const mutation = useMutation({
    mutationFn: async () =>
      apiFetch("/api/admin", {
        method: "PATCH",
        body: JSON.stringify({
          automationThreshold: Number(settings.automationThreshold),
          fraudThreshold: Number(settings.fraudThreshold),
          documentSlaHours: Number(settings.documentSlaHours),
          activeModelId: settings.activeModelId,
        }),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
  });

  if (adminQuery.isLoading) {
    return <div className="surface px-6 py-8 text-sm text-muted-foreground">Loading admin settings...</div>;
  }

  if (!adminQuery.data) {
    return <div className="surface px-6 py-8 text-sm text-destructive">Admin data unavailable.</div>;
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_420px]">
      <Card className="surface data-grid">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-primary/10 p-3 text-primary">
              <Settings2 className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>Admin settings</CardTitle>
              <CardDescription>Automation thresholds, model champion, and SLA guardrails.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium">Auto-approval threshold</label>
            <Input
              type="number"
              value={settings.automationThreshold}
              onChange={(event) => setSettings({ ...settings, automationThreshold: event.target.value })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Fraud escalation threshold</label>
            <Input
              type="number"
              value={settings.fraudThreshold}
              onChange={(event) => setSettings({ ...settings, fraudThreshold: event.target.value })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Document SLA (hours)</label>
            <Input
              type="number"
              value={settings.documentSlaHours}
              onChange={(event) => setSettings({ ...settings, documentSlaHours: event.target.value })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Champion model</label>
            <Select
              value={settings.activeModelId}
              onChange={(event) => setSettings({ ...settings, activeModelId: event.target.value })}
            >
              {adminQuery.data.models.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name} {model.version}
                </option>
              ))}
            </Select>
          </div>
          <div className="sm:col-span-2">
            <Button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
              {mutation.isPending ? "Saving..." : "Save settings"}
            </Button>
            {mutation.error ? (
              <p className="mt-3 text-sm text-destructive">{mutation.error.message}</p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5">
        <Card className="surface">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                <Layers3 className="h-5 w-5" />
              </div>
              <div>
                <CardTitle>Model registry</CardTitle>
                <CardDescription>Champion and challenger models for underwriting AI.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {adminQuery.data.models.map((model) => (
              <div key={model.id} className="rounded-[22px] border border-border/60 bg-white/80 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{model.name}</p>
                  <Badge variant={model.driftStatus === "stable" ? "success" : "warning"}>
                    {model.driftStatus}
                  </Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{model.description}</p>
                <p className="mt-3 text-sm font-medium">Accuracy {model.accuracy}%</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="surface-muted">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-secondary/20 p-3 text-foreground">
                <Webhook className="h-5 w-5" />
              </div>
              <div>
                <CardTitle>Webhook integrations</CardTitle>
                <CardDescription>Outbound event delivery destinations.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {adminQuery.data.integrations.map((integration) => (
              <div key={integration.id} className="rounded-[22px] bg-white/80 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{integration.name}</p>
                  <Badge variant={integration.status === "active" ? "success" : "warning"}>
                    {integration.status}
                  </Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{integration.endpoint}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
