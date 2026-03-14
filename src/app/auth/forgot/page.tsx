"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("riskops@carrier-demo.io");
  const [sent, setSent] = useState(false);

  function handleSend() {
    setSent(true);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <Card className="surface data-grid">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-primary/10 p-3 text-primary">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>Password reset</CardTitle>
              <CardDescription>Reset instructions for your RiskOps account.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm leading-7 text-muted-foreground">
            This demo does not send emails. Use this form to simulate the reset flow and
            return to the sign-in experience.
          </p>
          <div className="space-y-2">
            <label className="text-sm font-medium">Work email</label>
            <Input value={email} onChange={(event) => setEmail(event.target.value)} />
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={handleSend}>Send reset link</Button>
            <Link href="/auth/sign-in">
              <Button variant="outline">Back to sign in</Button>
            </Link>
          </div>
          {sent ? (
            <div className="flex items-center gap-2 rounded-[20px] bg-success/10 px-4 py-3 text-sm text-success">
              <CheckCircle2 className="h-4 w-4" />
              Reset link sent to {email}.
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card className="surface-muted">
        <CardHeader>
          <CardTitle>Need immediate access?</CardTitle>
          <CardDescription>Jump directly back into the demo environment.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {[
            "Use the sign-in page to pick a role and enter the platform.",
            "Underwriter and executive personas share the same real-time data stream.",
            "Admin sessions include model governance and rule management.",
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
