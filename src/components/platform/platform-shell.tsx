"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bell,
  FileSearch,
  FileText,
  LayoutDashboard,
  ListChecks,
  Search,
  Settings2,
  Shield,
  Waypoints,
} from "lucide-react";
import { ReactNode } from "react";
import { SignOutButton } from "@/components/platform/sign-out-button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { SessionUser } from "@/lib/types";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/applications", label: "Queue", icon: ListChecks },
  { href: "/applications/new", label: "Intake", icon: FileText },
  { href: "/risk-analysis", label: "Risk Analysis", icon: FileSearch },
  { href: "/portfolio", label: "Portfolio", icon: BarChart3 },
  { href: "/rules", label: "Rule Builder", icon: Waypoints },
  { href: "/reports", label: "Reports", icon: Bell },
  { href: "/admin", label: "Admin", icon: Settings2 },
] as const;

type PlatformShellProps = {
  children: ReactNode;
  session: SessionUser;
};

export function PlatformShell({ children, session }: PlatformShellProps) {
  const pathname = usePathname();
  const currentPage =
    navItems.find(
      (item) =>
        pathname === item.href ||
        (item.href !== "/dashboard" && pathname.startsWith(item.href)),
    )?.label ?? "Workspace";

  return (
    <div className="min-h-screen pb-8">
      <div className="mx-auto grid max-w-[1600px] gap-6 px-4 py-4 lg:grid-cols-[264px_minmax(0,1fr)] lg:px-6">
        <aside className="surface-muted hidden p-4 lg:flex lg:flex-col">
          <div className="rounded-[22px] border border-border/60 bg-white/90 p-5 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">Helix RiskOps</p>
                <p className="font-mono text-xs uppercase tracking-[0.28em] text-muted-foreground">
                  Intelligence Platform
                </p>
              </div>
            </div>
            <div className="mt-5 rounded-[18px] bg-muted/50 p-4">
              <p className="text-sm font-semibold">{session.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{session.title}</p>
              <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.24em] text-primary">
                {session.role}
              </p>
            </div>
          </div>

          <nav className="mt-6 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-[16px] px-4 py-3 text-sm font-medium transition-all",
                    active
                      ? "bg-slate-950 text-white shadow-lift"
                      : "text-muted-foreground hover:bg-white/70 hover:text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto rounded-[20px] border border-border/60 bg-white/80 p-4">
            <p className="page-kicker">Automation posture</p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
              <div className="rounded-2xl bg-muted/55 px-3 py-3">
                <p className="font-semibold">3</p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                  Models
                </p>
              </div>
              <div className="rounded-2xl bg-muted/55 px-3 py-3">
                <p className="font-semibold">4</p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                  Rules
                </p>
              </div>
              <div className="rounded-2xl bg-muted/55 px-3 py-3">
                <p className="font-semibold">2</p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                  Hooks
                </p>
              </div>
            </div>
          </div>
        </aside>

        <main className="space-y-5">
          <header className="surface flex flex-col gap-4 px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <p className="page-kicker">RiskOps workspace</p>
              <div className="mt-2 flex items-center gap-3">
                <h1 className="text-2xl font-semibold">{currentPage}</h1>
                <span className="pill hidden sm:inline-flex">{session.title}</span>
              </div>
            </div>
            <div className="flex w-full max-w-[520px] flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Search submissions, brokers, or policies" className="pl-11" />
              </div>
              <div className="flex items-center gap-3">
                <span className="pill">{session.role}</span>
                <SignOutButton />
              </div>
            </div>
          </header>

          <div className="surface overflow-x-auto p-3 lg:hidden">
            <div className="flex gap-2">
              {navItems.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "nav-pill whitespace-nowrap",
                      active ? "bg-primary text-primary-foreground" : "bg-muted/60 text-muted-foreground",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <div>{children}</div>
        </main>
      </div>
    </div>
  );
}
