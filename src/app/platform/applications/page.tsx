"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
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
import { formatCurrency } from "@/lib/utils";

const filters = ["All", "High Risk", "Medium Risk", "Low Risk", "Auto Approved"] as const;

export default function ApplicationsPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const deferredSearch = useDeferredValue(search.toLowerCase());

  const applicationsQuery = useQuery({
    queryKey: ["applications"],
    queryFn: () => apiFetch<Application[]>("/api/applications"),
  });
  const scoresQuery = useQuery({
    queryKey: ["scores"],
    queryFn: () => apiFetch<RiskScore[]>("/api/risk-scoring"),
  });

  const scoreMap = useMemo(() => {
    const map = new Map<string, RiskScore>();
    (scoresQuery.data ?? []).forEach((score) => map.set(score.applicationId, score));
    return map;
  }, [scoresQuery.data]);

  const filteredApplications = useMemo(() => {
    return (applicationsQuery.data ?? []).filter((application) => {
      const matchesSearch =
        application.businessName.toLowerCase().includes(deferredSearch) ||
        application.industry.toLowerCase().includes(deferredSearch) ||
        application.state.toLowerCase().includes(deferredSearch);
      const matchesFilter =
        filter === "All" || application.queueCategory === filter;
      return matchesSearch && matchesFilter;
    });
  }, [applicationsQuery.data, deferredSearch, filter]);

  if (applicationsQuery.isLoading || scoresQuery.isLoading) {
    return <div className="surface px-6 py-8 text-sm text-muted-foreground">Loading queue...</div>;
  }

  return (
    <div className="space-y-5">
      <Card className="surface data-grid">
        <CardContent className="grid gap-5 px-6 py-7 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
          <div>
            <p className="eyebrow">Application Queue Management</p>
            <h2 className="mt-4 text-3xl font-semibold">
              Sort submissions by urgency, evidence quality, and automation fit.
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">
              This queue blends risk score, rule output, fraud flags, and documentation state so the underwriting team sees exactly what needs action first.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_160px]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search business, industry, or state"
                className="pl-11"
              />
            </div>
            <Select value={filter} onChange={(event) => setFilter(event.target.value as (typeof filters)[number])}>
              {filters.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {filters.map((category) => {
          const count =
            category === "All"
              ? applicationsQuery.data?.length ?? 0
              : (applicationsQuery.data ?? []).filter(
                  (application) => application.queueCategory === category,
                ).length;

          return (
            <Card key={category} className="surface-muted">
              <CardContent className="px-5 py-5">
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
                  {category}
                </p>
                <p className="mt-3 text-3xl font-semibold">{count}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="surface">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <CardTitle>Prioritized submissions</CardTitle>
            <CardDescription>
              Filtered application queue with AI risk score overlays and direct review actions.
            </CardDescription>
          </div>
          <Link href="/applications/new">
            <Button>New application</Button>
          </Link>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHead>
              <tr>
                <TableHeaderCell>Applicant</TableHeaderCell>
                <TableHeaderCell>Queue</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell>Risk score</TableHeaderCell>
                <TableHeaderCell>Coverage</TableHeaderCell>
                <TableHeaderCell />
              </tr>
            </TableHead>
            <TableBody>
              {filteredApplications.map((application) => {
                const score = scoreMap.get(application.id);
                return (
                  <TableRow key={application.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{application.businessName}</p>
                        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                          {application.state} · {application.industry}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={queueCategoryStyles[application.queueCategory]}>
                        {application.queueCategory}
                      </Badge>
                    </TableCell>
                    <TableCell>{application.status}</TableCell>
                    <TableCell>{score ? score.overallScore : "--"}</TableCell>
                    <TableCell>{formatCurrency(application.coverageRequested)}</TableCell>
                    <TableCell className="text-right">
                      <Link href={`/applications/${application.id}`}>
                        <Button variant="ghost" size="sm">
                          Review
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
