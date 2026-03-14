"use client";

import { useQuery } from "@tanstack/react-query";
import { FileSpreadsheet, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { ReportsSnapshot } from "@/lib/types";

export default function ReportsPage() {
  const reportsQuery = useQuery({
    queryKey: ["reports"],
    queryFn: () => apiFetch<ReportsSnapshot>("/api/reports"),
  });

  if (reportsQuery.isLoading) {
    return <div className="surface px-6 py-8 text-sm text-muted-foreground">Loading reports...</div>;
  }

  if (!reportsQuery.data) {
    return <div className="surface px-6 py-8 text-sm text-destructive">Reports unavailable.</div>;
  }

  return (
    <div className="space-y-5">
      <Card className="surface data-grid">
        <CardContent className="grid gap-5 px-6 py-7 lg:grid-cols-[minmax(0,1fr)_420px]">
          <div>
            <p className="eyebrow">Reports & Analytics</p>
            <h2 className="mt-4 text-3xl font-semibold">
              Deliver executive rollups and operating reports from the same event stream.
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">
              Report snapshots summarize underwriting throughput, exposure shifts, and model governance updates without exporting the portfolio into separate BI tooling.
            </p>
          </div>
          <div className="grid gap-4">
            <div className="rounded-[24px] border border-border/60 bg-white/80 p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                  <FileSpreadsheet className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium">Operational reporting</p>
                  <p className="text-sm text-muted-foreground">Queue, productivity, and approval snapshots.</p>
                </div>
              </div>
            </div>
            <div className="rounded-[24px] border border-border/60 bg-white/80 p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-secondary/20 p-3 text-foreground">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium">Portfolio reporting</p>
                  <p className="text-sm text-muted-foreground">Exposure concentration and regional score movement.</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-3">
        {reportsQuery.data.reports.map((report) => (
          <Card key={report.id} className="surface">
            <CardHeader>
              <CardTitle>{report.name}</CardTitle>
              <CardDescription>{report.period}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-full bg-muted/45 px-4 py-2 text-sm font-medium text-muted-foreground">
                Status: {report.status}
              </div>
              <div className="space-y-3">
                {report.highlights.map((highlight) => (
                  <div key={highlight} className="rounded-[22px] bg-white/80 p-4 text-sm leading-6 text-muted-foreground">
                    {highlight}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
