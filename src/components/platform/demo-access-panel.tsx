"use client";

import { ShieldCheck, Sparkles, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { startTransition, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const roles = [
  {
    role: "underwriter",
    label: "Enter as Underwriter",
    description: "Review queue, inspect AI scores, and issue policy decisions.",
    icon: Users,
  },
  {
    role: "executive",
    label: "Enter as Executive",
    description: "Jump straight into portfolio analytics and productivity reporting.",
    icon: Sparkles,
  },
  {
    role: "admin",
    label: "Enter as Admin",
    description: "Manage models, rules, automations, and webhook integrations.",
    icon: ShieldCheck,
  },
] as const;

export function DemoAccessPanel() {
  const router = useRouter();
  const [pendingRole, setPendingRole] = useState<string | null>(null);

  async function handleLogin(role: (typeof roles)[number]["role"]) {
    setPendingRole(role);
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
        throw new Error("Unable to create demo session");
      }

      startTransition(() => {
        router.push("/dashboard");
        router.refresh();
      });
    } finally {
      setPendingRole(null);
    }
  }

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {roles.map((item) => {
        const Icon = item.icon;
        const isPending = pendingRole === item.role;
        return (
          <Card key={item.role} className="surface-muted h-full border-border/50">
            <CardContent className="flex h-full flex-col gap-5 px-6 py-6">
              <div className="flex items-start justify-between">
                <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="pill">Demo role</span>
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-semibold">{item.label}</h3>
                <p className="text-sm leading-6 text-muted-foreground">
                  {item.description}
                </p>
              </div>
              <div className="mt-auto">
                <Button
                  className="w-full"
                  onClick={() => handleLogin(item.role)}
                  disabled={isPending}
                >
                  {isPending ? "Launching..." : item.label}
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
