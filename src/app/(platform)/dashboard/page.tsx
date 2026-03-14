"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, Clock3, ShieldAlert } from "lucide-react";
import { ApprovalTrendChart, ProductivityChart, RiskDistributionChart } from "@/components/platform/charts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { alertSeverityStyles, queueCategoryStyles } from "@/lib/catalog";
import { Application, DashboardAnalytics } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

export default function DashboardPage() {
  const [showReleaseNotes, setShowReleaseNotes] = useState(false);
  const analyticsQuery = useQuery({
    queryKey: ["analytics"],
    queryFn: () => apiFetch<DashboardAnalytics>("/api/analytics"),
  });
  const applicationsQuery = useQuery({
    queryKey: ["applications"],
    queryFn: () => apiFetch<Application[]>("/api/applications"),
  });

  if (analyticsQuery.isLoading || applicationsQuery.isLoading) {
    return <div className="surface px-6 py-8 text-sm text-muted-foreground">Loading dashboard...</div>;
  }

  if (analyticsQuery.error || applicationsQuery.error || !analyticsQuery.data || !applicationsQuery.data) {
    return (
      <div className="surface px-6 py-8 text-sm text-destructive">
        Unable to load dashboard data.
      </div>
    );
  }

  const analytics = analyticsQuery.data;
  const applications = applicationsQuery.data.slice(0, 6);

  return (
    <div className="space-y-5">
      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_420px]">
        <Card className="surface data-grid overflow-hidden">
          <CardContent className="grid gap-8 px-6 py-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div>
              <p className="eyebrow">Underwriter command center</p>
              <h2 className="mt-5 max-w-2xl text-3xl font-semibold">
                Prioritize what needs human judgment and let automation handle the rest.
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
                Helix continuously scores risk, predicts claims, explains model output,
                and routes cases by underwriting urgency. High-risk and incomplete packets
                surface first, while straight-through candidates bind automatically.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/applications/new">
                  <Button>
                    Submit demo application
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/risk-analysis">
                  <Button variant="outline">Inspect risk engine</Button>
                </Link>
                <Button variant="ghost" onClick={() => setShowReleaseNotes(true)}>
                  Release notes
                </Button>
              </div>
            </div>

            <div className="grid gap-4">
              <div className="surface-muted p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Straight-through policies</p>
                    <p className="text-sm text-muted-foreground">
                      Low-risk applications approved within policy appetite and evidence thresholds.
                    </p>
                  </div>
                </div>
              </div>
              <div className="surface-muted p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-warning/20 p-3 text-foreground">
                    <Clock3 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">SLA queue triage</p>
                    <p className="text-sm text-muted-foreground">
                      High-risk CAT and missing-document submissions trigger escalations in real time.
                    </p>
                  </div>
                </div>
              </div>
              <div className="surface-muted p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-destructive/10 p-3 text-destructive">
                    <ShieldAlert className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Fraud watch</p>
                    <p className="text-sm text-muted-foreground">
                      Anomaly detectors highlight documentation gaps and suspicious leverage signals.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          {analytics.kpis.map((kpi) => (
            <Card key={kpi.label} className="surface-muted">
              <CardContent className="px-6 py-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.24em] text-muted-foreground">
                      {kpi.label}
                    </p>
                    <p className="mt-3 text-3xl font-semibold">{kpi.value}</p>
                  </div>
                  <Badge variant="success">{kpi.delta}</Badge>
                </div>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{kpi.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="surface">
          <CardHeader>
            <CardTitle>Portfolio risk mix</CardTitle>
            <CardDescription>Distribution across queue categories.</CardDescription>
          </CardHeader>
          <CardContent>
            <RiskDistributionChart data={analytics.riskDistribution} />
            <div className="grid gap-2 text-sm">
              {analytics.riskDistribution.map((entry) => (
                <div key={entry.category} className="flex items-center justify-between rounded-2xl bg-muted/45 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Badge className={queueCategoryStyles[entry.category]}>{entry.category}</Badge>
                    <span>{entry.count} applications</span>
                  </div>
                  <span className="font-medium">{formatCurrency(entry.premium)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="surface">
          <CardHeader>
            <CardTitle>Approval trend</CardTitle>
            <CardDescription>Submissions versus approvals over the last 6 months.</CardDescription>
          </CardHeader>
          <CardContent>
            <ApprovalTrendChart data={analytics.approvalTrend} />
          </CardContent>
        </Card>

        <Card className="surface">
          <CardHeader>
            <CardTitle>Underwriter productivity</CardTitle>
            <CardDescription>Current case load and approval velocity by operator.</CardDescription>
          </CardHeader>
          <CardContent>
            <ProductivityChart data={analytics.productivity} />
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_420px]">
        <Card className="surface">
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <CardTitle>Application queue</CardTitle>
              <CardDescription>Highest priority cases across the underwriting book.</CardDescription>
            </div>
            <Link href="/applications">
              <Button variant="outline" size="sm">
                Open full queue
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHead>
                <tr>
                  <TableHeaderCell>Applicant</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell>Geography</TableHeaderCell>
                  <TableHeaderCell>Revenue</TableHeaderCell>
                  <TableHeaderCell />
                </tr>
              </TableHead>
              <TableBody>
                {applications.map((application) => (
                  <TableRow key={application.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{application.businessName}</p>
                        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                          {application.industry}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={queueCategoryStyles[application.queueCategory]}>
                        {application.queueCategory}
                      </Badge>
                    </TableCell>
                    <TableCell>{application.state}</TableCell>
                    <TableCell>{formatCurrency(application.revenue)}</TableCell>
                    <TableCell className="text-right">
                      <Link href={`/applications/${application.id}`}>
                        <Button variant="ghost" size="sm">
                          Review
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="grid gap-6">
          <Card className="surface">
            <CardHeader>
              <CardTitle>Open alerts</CardTitle>
              <CardDescription>Events requiring operational attention.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {analytics.hotAlerts.map((alert) => (
                <div key={alert.id} className="rounded-[22px] border border-border/60 bg-white/80 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium">{alert.title}</p>
                    <Badge className={alertSeverityStyles[alert.severity]}>{alert.severity}</Badge>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {alert.description}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="surface">
            <CardHeader>
              <CardTitle>Audit stream</CardTitle>
              <CardDescription>Recent platform events emitted through the event system.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {analytics.recentAudits.map((audit) => (
                <div key={audit.id} className="rounded-[22px] border border-border/60 bg-muted/35 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold">{audit.action}</p>
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                      {audit.entityType}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{audit.details}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>

      <Dialog
        open={showReleaseNotes}
        onClose={() => setShowReleaseNotes(false)}
        title="Platform release notes"
      >
        <div className="space-y-3 text-sm text-muted-foreground">
          <div className="rounded-[22px] border border-border/60 bg-white/80 p-4">
            Automated underwriting queue now prioritizes cases with combined fraud and documentation gaps.
          </div>
          <div className="rounded-[22px] border border-border/60 bg-white/80 p-4">
            AI document analyzer highlights extracted fields and anomalies in the application review panel.
          </div>
          <div className="rounded-[22px] border border-border/60 bg-white/80 p-4">
            Portfolio dashboards now include risk distribution and approval trend tracking.
          </div>
        </div>
      </Dialog>
    </div>
  );
}
