"use client";

import { useQuery } from "@tanstack/react-query";
import { ApprovalTrendChart, RiskDistributionChart } from "@/components/platform/charts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { DashboardAnalytics, ReportsSnapshot } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

export default function PortfolioPage() {
  const analyticsQuery = useQuery({
    queryKey: ["analytics"],
    queryFn: () => apiFetch<DashboardAnalytics>("/api/analytics"),
  });
  const reportsQuery = useQuery({
    queryKey: ["reports"],
    queryFn: () => apiFetch<ReportsSnapshot>("/api/reports"),
  });

  if (analyticsQuery.isLoading || reportsQuery.isLoading) {
    return <div className="surface px-6 py-8 text-sm text-muted-foreground">Loading portfolio analytics...</div>;
  }

  if (!analyticsQuery.data || !reportsQuery.data) {
    return <div className="surface px-6 py-8 text-sm text-destructive">Portfolio analytics unavailable.</div>;
  }

  return (
    <div className="space-y-5">
      <Card className="surface data-grid">
        <CardContent className="px-6 py-7">
          <p className="eyebrow">Risk Portfolio Dashboard</p>
          <h2 className="mt-4 text-3xl font-semibold">
            Measure concentration, trend risk, and premium exposure across the book.
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">
            Executives can see approval rate movement, line-of-business exposure, and regional score concentration without leaving the operating dashboard.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="surface">
          <CardHeader>
            <CardTitle>Portfolio distribution</CardTitle>
            <CardDescription>Current application mix across risk categories.</CardDescription>
          </CardHeader>
          <CardContent>
            <RiskDistributionChart data={analyticsQuery.data.riskDistribution} />
          </CardContent>
        </Card>

        <Card className="surface">
          <CardHeader>
            <CardTitle>Score and approval trend</CardTitle>
            <CardDescription>Submission throughput and approvals across reporting periods.</CardDescription>
          </CardHeader>
          <CardContent>
            <ApprovalTrendChart data={analyticsQuery.data.approvalTrend} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="surface">
          <CardHeader>
            <CardTitle>Line-of-business exposure</CardTitle>
            <CardDescription>Bound premium by product group.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHead>
                <tr>
                  <TableHeaderCell>Line</TableHeaderCell>
                  <TableHeaderCell>Exposure</TableHeaderCell>
                </tr>
              </TableHead>
              <TableBody>
                {reportsQuery.data.portfolioExposure.map((entry) => (
                  <TableRow key={entry.line}>
                    <TableCell>{entry.line}</TableCell>
                    <TableCell>{formatCurrency(entry.exposure)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="surface">
          <CardHeader>
            <CardTitle>Regional score concentration</CardTitle>
            <CardDescription>Average risk score by primary underwriting region.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHead>
                <tr>
                  <TableHeaderCell>Region</TableHeaderCell>
                  <TableHeaderCell>Average risk score</TableHeaderCell>
                </tr>
              </TableHead>
              <TableBody>
                {reportsQuery.data.regionalRisk.map((entry) => (
                  <TableRow key={entry.region}>
                    <TableCell>{entry.region}</TableCell>
                    <TableCell>{entry.avgScore}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
