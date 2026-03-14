"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export default function SignUpPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "Jordan Watts",
    email: "jordan@carrier-demo.io",
    company: "Northwind Insurance",
    role: "executive",
    message: "Interested in underwriting automation and portfolio risk intelligence.",
  });

  async function handleStartDemo() {
    setLoading(true);
    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ role: form.role }),
      });

      if (!response.ok) {
        throw new Error("Unable to start demo");
      }

      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <Card className="surface data-grid">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-primary/10 p-3 text-primary">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>Request a demo</CardTitle>
              <CardDescription>We will tailor the platform to your underwriting team.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Full name</label>
              <Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Work email</label>
              <Input value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Company</label>
              <Input value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Primary role</label>
              <Select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
                <option value="underwriter">Underwriter</option>
                <option value="executive">Executive</option>
                <option value="admin">Admin</option>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-medium">What are you looking to solve?</label>
              <Textarea value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={handleStartDemo} disabled={loading}>
              {loading ? "Starting demo..." : "Start demo session"}
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Link href="/auth/sign-in">
              <Button variant="outline">Back to sign in</Button>
            </Link>
          </div>
          <p className="text-xs text-muted-foreground">
            Demo note: This does not create a real account. It launches a role-based session.
          </p>
        </CardContent>
      </Card>

      <Card className="surface-muted">
        <CardHeader>
          <CardTitle>What you will see in the demo</CardTitle>
          <CardDescription>RiskOps workflows in a modern enterprise UI.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          {[
            "Application intake with automated risk scoring.",
            "AI fraud detection and explainable model outputs.",
            "Document processing with extraction summaries.",
            "Queue prioritization, audit logs, and alerts.",
            "Portfolio dashboards for executive reporting.",
          ].map((item) => (
            <div key={item} className="rounded-[22px] border border-border/60 bg-white/80 p-4">
              {item}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
