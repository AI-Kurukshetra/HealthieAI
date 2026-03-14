"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export default function SignInPage() {
  const router = useRouter();
  const [role, setRole] = useState("underwriter");
  const [email, setEmail] = useState("riskops@carrier-demo.io");
  const [loading, setLoading] = useState(false);

  async function handleSignIn() {
    setLoading(true);
    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ role }),
      });

      if (!response.ok) {
        throw new Error("Unable to sign in");
      }

      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <Card className="surface data-grid">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-primary/10 p-3 text-primary">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>Helix RiskOps</CardTitle>
              <CardDescription>Risk intelligence for underwriting teams.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <h1 className="text-4xl font-semibold leading-tight">
            Welcome back to your underwriting command center.
          </h1>
          <p className="text-sm leading-7 text-muted-foreground">
            This demo uses role-based sessions. Choose your persona to explore the same
            platform experience across underwriting, executive, and admin workflows.
          </p>
          <div className="grid gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Work email</label>
              <Input value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Role</label>
              <Select value={role} onChange={(event) => setRole(event.target.value)}>
                <option value="underwriter">Underwriter</option>
                <option value="executive">Executive</option>
                <option value="admin">Admin</option>
              </Select>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={handleSignIn} disabled={loading}>
              {loading ? "Signing in..." : "Enter platform"}
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Link href="/auth/forgot" className="text-sm text-muted-foreground hover:text-foreground">
              Forgot password
            </Link>
          </div>
          <p className="text-xs text-muted-foreground">
            Demo note: No password is required for this experience.
          </p>
        </CardContent>
      </Card>

      <Card className="surface-muted">
        <CardHeader>
          <CardTitle>Why teams choose Helix</CardTitle>
          <CardDescription>Designed for real-time underwriting operations.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          {[
            "Automated risk scoring with explainable drivers.",
            "Workflow orchestration that routes cases by urgency.",
            "Fraud detection and claim prediction on every intake.",
            "Portfolio dashboards with executive-ready analytics.",
          ].map((item) => (
            <div key={item} className="rounded-[22px] border border-border/60 bg-white/80 p-4">
              {item}
            </div>
          ))}
          <div className="rounded-[22px] border border-border/60 bg-white/80 p-4">
            <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">Need access?</p>
            <Link href="/auth/sign-up" className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-primary">
              Request a demo account
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
