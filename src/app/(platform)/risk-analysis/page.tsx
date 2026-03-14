"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bot, Radar, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { queueCategoryStyles } from "@/lib/catalog";
import { Application, RiskScore } from "@/lib/types";
import { formatPercent } from "@/lib/utils";

export default function RiskAnalysisPage() {
  const scoresQuery = useQuery({
    queryKey: ["scores"],
    queryFn: () => apiFetch<RiskScore[]>("/api/risk-scoring"),
  });
  const applicationsQuery = useQuery({
    queryKey: ["applications"],
    queryFn: () => apiFetch<Application[]>("/api/applications"),
  });

  const enriched = useMemo(() => {
    const applications = applicationsQuery.data ?? [];
    return (scoresQuery.data ?? [])
      .map((score) => ({
        score,
        application: applications.find((application) => application.id === score.applicationId),
      }))
      .filter((entry) => Boolean(entry.application))
      .sort((left, right) => right.score.overallScore - left.score.overallScore);
  }, [applicationsQuery.data, scoresQuery.data]);

  if (scoresQuery.isLoading || applicationsQuery.isLoading) {
    return <div className="surface px-6 py-8 text-sm text-muted-foreground">Loading risk analytics...</div>;
  }

  return (
    <div className="space-y-5">
      <Card className="surface data-grid">
        <CardContent className="grid gap-6 px-6 py-7 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div>
            <p className="eyebrow">Automated Risk Scoring Engine</p>
            <h2 className="mt-4 text-3xl font-semibold">
              Inspect the models behind underwriting triage, fraud signals, and claim predictions.
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">
              Helix runs three explainable AI modules across every application: a champion risk
              model, an anomaly detector for suspicious submissions, and a predictive claim
              probability estimator for future loss frequency.
            </p>
          </div>
          <div className="grid gap-4">
            {[
              {
                icon: Bot,
                title: "Explainable risk score",
                description: "Score breakdown across geography, claims, property, and finance.",
              },
              {
                icon: ShieldAlert,
                title: "AI fraud detection",
                description: "Anomaly patterns elevate suspicious leverage and evidence gaps.",
              },
              {
                icon: Radar,
                title: "Predictive claim probability",
                description: "Forward-looking estimate of annualized claim likelihood.",
              },
            ].map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="rounded-[24px] border border-border/60 bg-white/80 p-5">
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium">{feature.title}</p>
                      <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="surface-muted">
          <CardHeader>
            <CardTitle>Top anomaly cases</CardTitle>
            <CardDescription>Highest fraud scores across current submissions.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {enriched.slice(0, 3).map((entry) => (
              <div key={entry.score.id} className="rounded-[22px] bg-white/80 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{entry.application?.businessName}</p>
                  <Badge variant={(entry.score.fraudScore ?? 0) > 45 ? "destructive" : "warning"}>
                    {entry.score.fraudScore}
                  </Badge>
                </div>
                <div className="mt-3">
                  <Progress value={entry.score.fraudScore} indicatorClassName="bg-destructive" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="surface-muted">
          <CardHeader>
            <CardTitle>Auto-approval candidates</CardTitle>
            <CardDescription>Low-risk submissions with clean model outputs.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {enriched
              .filter((entry) => entry.application?.queueCategory === "Auto Approved")
              .slice(0, 3)
              .map((entry) => (
                <div key={entry.score.id} className="rounded-[22px] bg-white/80 p-4">
                  <p className="font-medium">{entry.application?.businessName}</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Score {entry.score.overallScore} · Claim probability {formatPercent(entry.score.claimProbability)}
                  </p>
                </div>
              ))}
          </CardContent>
        </Card>

        <Card className="surface-muted">
          <CardHeader>
            <CardTitle>Model confidence</CardTitle>
            <CardDescription>Confidence levels across the active underwriting set.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {enriched.slice(0, 3).map((entry) => (
              <div key={entry.score.id} className="rounded-[22px] bg-white/80 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{entry.application?.businessName}</p>
                  <span className="text-sm font-semibold">{entry.score.confidence}%</span>
                </div>
                <div className="mt-3">
                  <Progress value={entry.score.confidence} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="surface">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <CardTitle>Risk-scored applications</CardTitle>
            <CardDescription>Combined view of risk, fraud, claims, and explainability outputs.</CardDescription>
          </div>
          <Link href="/applications">
            <Button variant="outline" size="sm">
              Open queue
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHead>
              <tr>
                <TableHeaderCell>Applicant</TableHeaderCell>
                <TableHeaderCell>Queue</TableHeaderCell>
                <TableHeaderCell>Risk</TableHeaderCell>
                <TableHeaderCell>Fraud</TableHeaderCell>
                <TableHeaderCell>Claim probability</TableHeaderCell>
                <TableHeaderCell>Top explanation</TableHeaderCell>
              </tr>
            </TableHead>
            <TableBody>
              {enriched.map((entry) => (
                <TableRow key={entry.score.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{entry.application?.businessName}</p>
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                        {entry.application?.state} · {entry.application?.industry}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={queueCategoryStyles[entry.application?.queueCategory ?? "Medium Risk"]}>
                      {entry.application?.queueCategory}
                    </Badge>
                  </TableCell>
                  <TableCell>{entry.score.overallScore}</TableCell>
                  <TableCell>{entry.score.fraudScore}</TableCell>
                  <TableCell>{formatPercent(entry.score.claimProbability)}</TableCell>
                  <TableCell className="max-w-[360px] text-muted-foreground">
                    {entry.score.explanation[0]}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
