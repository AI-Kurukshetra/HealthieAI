"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, ShieldAlert, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { documentTypeLabels, queueCategoryStyles } from "@/lib/catalog";
import { ApplicationDetail } from "@/lib/types";
import { formatCurrency, formatPercent } from "@/lib/utils";

export default function ApplicationReviewPage() {
  const params = useParams<{ id: string }>();
  const applicationId = params.id;
  const queryClient = useQueryClient();

  const [decisionReason, setDecisionReason] = useState(
    "Reviewed AI recommendation and supporting evidence.",
  );
  const [documentState, setDocumentState] = useState({
    type: "inspection_report",
    fileName: "supplemental-inspection.txt",
    text: "Inspection follow-up. Sprinkler systems confirmed. Revenue $4.2 million. Claims: 1.",
  });

  const detailQuery = useQuery({
    queryKey: ["application", applicationId],
    queryFn: () => apiFetch<ApplicationDetail>(`/api/applications/${applicationId}`),
    enabled: Boolean(applicationId),
  });

  const documentMutation = useMutation({
    mutationFn: async () =>
      apiFetch(`/api/documents/analyze`, {
        method: "POST",
        body: JSON.stringify({
          applicationId,
          ...documentState,
        }),
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["application", applicationId] }),
        queryClient.invalidateQueries({ queryKey: ["applications"] }),
        queryClient.invalidateQueries({ queryKey: ["analytics"] }),
        queryClient.invalidateQueries({ queryKey: ["scores"] }),
      ]);
    },
  });

  const decisionMutation = useMutation({
    mutationFn: async (outcome: "approve" | "reject" | "request_more_info") =>
      apiFetch("/api/decisions", {
        method: "POST",
        body: JSON.stringify({
          applicationId,
          outcome,
          reason: decisionReason,
        }),
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["application", applicationId] }),
        queryClient.invalidateQueries({ queryKey: ["applications"] }),
        queryClient.invalidateQueries({ queryKey: ["analytics"] }),
      ]);
    },
  });

  const detail = detailQuery.data;

  const missingDocuments = useMemo(() => {
    if (!detail) {
      return [];
    }

    const existingTypes = new Set(detail.documents.map((document) => document.type));
    return detail.application.requestedDocuments.filter((type) => !existingTypes.has(type));
  }, [detail]);

  if (detailQuery.isLoading) {
    return <div className="surface px-6 py-8 text-sm text-muted-foreground">Loading application review...</div>;
  }

  if (detailQuery.error || !detail) {
    return (
      <div className="surface px-6 py-8 text-sm text-destructive">
        Application detail could not be loaded.
      </div>
    );
  }

  const { application, score, risk } = detail;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/applications" className="text-sm text-muted-foreground hover:text-foreground">
            Back to queue
          </Link>
          <h2 className="mt-3 text-3xl font-semibold">{application.businessName}</h2>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            {application.industry} · {application.state} · Submitted via {application.sourceChannel}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge className={queueCategoryStyles[application.queueCategory]}>{application.queueCategory}</Badge>
          <Badge variant="outline">{application.status}</Badge>
        </div>
      </div>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_420px]">
        <Card className="surface">
          <CardHeader>
            <CardTitle>AI risk analysis</CardTitle>
            <CardDescription>
              Explainable risk score, fraud signal, and predicted claim probability.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-[24px] bg-muted/40 p-5">
                  <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
                    Risk score
                  </p>
                  <p className="mt-3 text-4xl font-semibold">{score?.overallScore ?? "--"}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{score?.riskCategory} risk</p>
                </div>
                <div className="rounded-[24px] bg-muted/40 p-5">
                  <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
                    Claim probability
                  </p>
                  <p className="mt-3 text-4xl font-semibold">
                    {score ? formatPercent(score.claimProbability) : "--"}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">Forward-looking annual estimate</p>
                </div>
              </div>

              <div className="rounded-[24px] border border-border/60 bg-white/80 p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">Fraud anomaly index</p>
                    <p className="text-sm text-muted-foreground">
                      Higher values indicate documentation or leverage anomalies.
                    </p>
                  </div>
                  <span className="text-2xl font-semibold">{score?.fraudScore ?? "--"}</span>
                </div>
                <div className="mt-4">
                  <Progress
                    value={score?.fraudScore ?? 0}
                    indicatorClassName={(score?.fraudScore ?? 0) > 45 ? "bg-destructive" : "bg-warning"}
                  />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {application.fraudFlags.length > 0 ? (
                    application.fraudFlags.map((flag) => (
                      <Badge key={flag} variant="destructive">
                        {flag}
                      </Badge>
                    ))
                  ) : (
                    <Badge variant="success">No active anomaly flags</Badge>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-[26px] border border-border/60 bg-muted/28 p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium">Explainable AI rationale</p>
                  <p className="text-sm text-muted-foreground">
                    Why the model assigned this score.
                  </p>
                </div>
              </div>
              <div className="mt-5 space-y-3">
                {score?.explanation.map((line) => (
                  <div key={line} className="rounded-[20px] bg-white/80 px-4 py-4 text-sm leading-6 text-muted-foreground">
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-5">
          <Card className="surface-muted">
            <CardHeader>
              <CardTitle>Submission snapshot</CardTitle>
              <CardDescription>Structured application data used for scoring.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="rounded-[22px] bg-white/80 px-4 py-4">
                <p className="font-medium">Property address</p>
                <p className="mt-2 text-muted-foreground">{application.propertyAddress}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-[22px] bg-white/80 px-4 py-4">
                  <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">Revenue</p>
                  <p className="mt-2 font-semibold">{formatCurrency(application.revenue)}</p>
                </div>
                <div className="rounded-[22px] bg-white/80 px-4 py-4">
                  <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">Coverage</p>
                  <p className="mt-2 font-semibold">{formatCurrency(application.coverageRequested)}</p>
                </div>
                <div className="rounded-[22px] bg-white/80 px-4 py-4">
                  <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">Claims count</p>
                  <p className="mt-2 font-semibold">{application.claimsCount}</p>
                </div>
                <div className="rounded-[22px] bg-white/80 px-4 py-4">
                  <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">Claims paid</p>
                  <p className="mt-2 font-semibold">{formatCurrency(application.claimsAmount)}</p>
                </div>
              </div>
              <div className="rounded-[22px] bg-white/80 px-4 py-4">
                <p className="font-medium">Risk factors</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {application.riskFactors.map((factor) => (
                    <Badge key={factor} variant="outline">
                      {factor}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="surface">
            <CardHeader>
              <CardTitle>Risk driver scores</CardTitle>
              <CardDescription>How the model broke down exposure components.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: "Geographic", value: risk?.geographicScore ?? 0 },
                { label: "Property", value: risk?.propertyScore ?? 0 },
                { label: "Claims", value: risk?.claimsScore ?? 0 },
                { label: "Financial", value: risk?.financialScore ?? 0 },
              ].map((entry) => (
                <div key={entry.label} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>{entry.label}</span>
                    <span className="font-medium">{entry.value}</span>
                  </div>
                  <Progress value={entry.value * 4} />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Card className="surface">
          <CardHeader>
            <CardTitle>Document processing</CardTitle>
            <CardDescription>
              AI document analyzer extracts structured evidence from uploaded files.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="rounded-[24px] border border-border/60 bg-muted/25 p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium">Required evidence</p>
                  <p className="text-sm text-muted-foreground">
                    Missing documents keep the workflow in a pending state.
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {application.requestedDocuments.map((type) => {
                  const missing = missingDocuments.includes(type);
                  return (
                    <Badge key={type} variant={missing ? "warning" : "success"}>
                      {documentTypeLabels[type]} {missing ? "missing" : "received"}
                    </Badge>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {detail.documents.map((document) => (
                <div key={document.id} className="rounded-[24px] border border-border/60 bg-white/80 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium">{document.fileName}</p>
                    <Badge variant="outline">{document.confidence}%</Badge>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{document.summary}</p>
                  {document.anomalies.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {document.anomalies.map((anomaly) => (
                        <Badge key={anomaly} variant="warning">
                          {anomaly}
                        </Badge>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="rounded-[26px] border border-border/60 bg-white/80 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Document type</label>
                  <Select
                    value={documentState.type}
                    onChange={(event) => setDocumentState({ ...documentState, type: event.target.value })}
                  >
                    {Object.entries(documentTypeLabels).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">File name</label>
                  <Input
                    value={documentState.fileName}
                    onChange={(event) =>
                      setDocumentState({ ...documentState, fileName: event.target.value })
                    }
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-sm font-medium">Document text / OCR excerpt</label>
                  <Textarea
                    value={documentState.text}
                    onChange={(event) => setDocumentState({ ...documentState, text: event.target.value })}
                  />
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button onClick={() => documentMutation.mutate()} disabled={documentMutation.isPending}>
                  {documentMutation.isPending ? "Analyzing..." : "Analyze document"}
                </Button>
                {documentMutation.error ? (
                  <p className="self-center text-sm text-destructive">
                    {documentMutation.error.message}
                  </p>
                ) : null}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6">
          <Card className="surface">
            <CardHeader>
              <CardTitle>Decision engine</CardTitle>
              <CardDescription>
                Approve, reject, or request more information. Every action is audited.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-[22px] bg-muted/35 p-4">
                <p className="font-medium">Decision rationale</p>
                <Textarea
                  className="mt-3"
                  value={decisionReason}
                  onChange={(event) => setDecisionReason(event.target.value)}
                />
              </div>
              <div className="grid gap-3">
                <Button
                  onClick={() => decisionMutation.mutate("approve")}
                  disabled={decisionMutation.isPending}
                >
                  Approve policy
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => decisionMutation.mutate("request_more_info")}
                  disabled={decisionMutation.isPending}
                >
                  Request more information
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => decisionMutation.mutate("reject")}
                  disabled={decisionMutation.isPending}
                >
                  Reject application
                </Button>
              </div>
              {decisionMutation.error ? (
                <p className="text-sm text-destructive">{decisionMutation.error.message}</p>
              ) : null}
            </CardContent>
          </Card>

          <Card className="surface-muted">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-destructive/10 p-3 text-destructive">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle>Audit and decision history</CardTitle>
                  <CardDescription>Policy actions, AI events, and workflow updates.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {[...detail.decisions, ...detail.audits].slice(0, 8).map((record) => (
                <div key={record.id} className="rounded-[22px] bg-white/80 p-4">
                  <p className="font-medium">
                    {"outcome" in record ? `Decision: ${record.outcome}` : record.action}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {"reason" in record ? record.reason : record.details}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
