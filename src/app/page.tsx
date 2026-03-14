import Link from "next/link";
import {
  ArrowRight,
  Bot,
  ChartNoAxesCombined,
  FileStack,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Workflow,
} from "lucide-react";
import { DemoAccessPanel } from "@/components/platform/demo-access-panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getServerSession } from "@/lib/auth";

const featureCards = [
  {
    title: "AI risk scoring",
    description: "Explainable scoring combines claims, property, geographic, and financial signals.",
    icon: Bot,
  },
  {
    title: "Workflow automation",
    description: "Low-risk policies auto-approve while complex cases route to senior underwriters.",
    icon: Workflow,
  },
  {
    title: "Portfolio analytics",
    description: "Track risk distribution, approval velocity, and team productivity in one control plane.",
    icon: ChartNoAxesCombined,
  },
  {
    title: "Audit-grade operations",
    description: "Every rule change, document update, and underwriting action lands in an immutable log.",
    icon: ShieldCheck,
  },
] as const;

export default function HomePage() {
  const session = getServerSession();

  return (
    <main className="min-h-screen">
      <section className="section-shell py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-primary/10 p-3 text-primary">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">Helix RiskOps</p>
              <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground">
                Intelligence Platform
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/auth/sign-in" className="text-sm font-medium text-muted-foreground hover:text-foreground">
              Sign in
            </Link>
            <Link href="/auth/sign-up">
              <Button size="sm">Request demo</Button>
            </Link>
          </div>
        </div>
        <div className="surface relative overflow-hidden">
          <div className="absolute inset-0 bg-hero-glow opacity-80" />
          <div className="relative grid gap-12 px-6 py-10 lg:grid-cols-[minmax(0,1fr)_460px] lg:px-10 lg:py-12">
            <div className="space-y-8">
              <div className="flex flex-wrap items-center gap-3">
                <span className="eyebrow">RiskOps Intelligence Platform</span>
                <span className="pill">For carriers and MGAs</span>
              </div>
              <div className="space-y-5">
                <h1 className="max-w-4xl font-semibold leading-[1.05]">
                  Underwriting teams move faster when risk intelligence is built into the workflow.
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
                  Helix RiskOps orchestrates intake, AI scoring, fraud detection, document analysis,
                  and audit-grade decisions in a single, API-first platform.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="stat-tile">
                  <p className="font-mono text-xs uppercase tracking-[0.28em] text-muted-foreground">
                    Intake to decision
                  </p>
                  <p className="mt-3 text-3xl font-semibold">11 hrs</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Median turnaround with automation routing.
                  </p>
                </div>
                <div className="stat-tile">
                  <p className="font-mono text-xs uppercase tracking-[0.28em] text-muted-foreground">
                    Auto-approved
                  </p>
                  <p className="mt-3 text-3xl font-semibold">24%</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Straight-through policies bound instantly.
                  </p>
                </div>
                <div className="stat-tile">
                  <p className="font-mono text-xs uppercase tracking-[0.28em] text-muted-foreground">
                    Live AI modules
                  </p>
                  <p className="mt-3 text-3xl font-semibold">4</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Scoring, fraud, claims, and documents.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {session ? (
                  <Link href="/dashboard">
                    <Button size="lg">
                      Enter Platform
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                ) : (
                  <a href="#demo-access">
                    <Button size="lg">
                      Launch Demo
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </a>
                )}
                <Link href="/dashboard">
                  <Button variant="outline" size="lg">
                    Preview Dashboard
                  </Button>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span>Trusted by modern insurance operators</span>
                <div className="flex items-center gap-4 font-mono text-xs uppercase tracking-[0.32em]">
                  <span>Arbor MGA</span>
                  <span>Northwind</span>
                  <span>Atlas Underwriting</span>
                </div>
              </div>
            </div>

            <div className="space-y-5">
              <div className="surface-outline data-grid relative overflow-hidden px-6 py-6">
                <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-primary/10 to-transparent" />
                <div className="relative space-y-5">
                  <div className="rounded-[24px] border border-white/80 bg-white/90 p-5 shadow-soft">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-mono text-xs uppercase tracking-[0.28em] text-muted-foreground">
                          Live demo flow
                        </p>
                        <h3 className="mt-2 text-xl font-semibold">Broker to bind in 7 steps</h3>
                      </div>
                      <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                        <Sparkles className="h-5 w-5" />
                      </div>
                    </div>
                    <div className="mt-5 space-y-4">
                      {[
                        "Application intake with structured business and property data",
                        "AI scoring plus explainable underwriting rationale",
                        "Fraud and anomaly detection",
                        "Queue prioritization and SLA routing",
                        "Underwriter review with document extraction",
                        "Decision audit log and webhook dispatch",
                        "Portfolio metrics update in real time",
                      ].map((step, index) => (
                        <div key={step} className="flex gap-3">
                          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                            {index + 1}
                          </div>
                          <p className="text-sm leading-6 text-muted-foreground">{step}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[24px] border border-border/70 bg-white/85 p-5">
                    <div className="flex items-center gap-3">
                      <div className="rounded-2xl bg-secondary/20 p-3 text-foreground">
                        <FileStack className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">API-first by design</p>
                        <p className="text-sm text-muted-foreground">
                          Applications, rules, scoring, decisions, analytics, audits, and alerts
                          are exposed over REST endpoints.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="surface-muted p-6">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-accent/10 p-3 text-accent">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Portfolio intelligence</p>
                    <p className="text-sm text-muted-foreground">
                      Real-time dashboards for score trends, exposure, and underwriter performance.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-shell py-6">
        <div className="grid gap-4 lg:grid-cols-4">
          {featureCards.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title} className="surface-muted border-border/40">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-6">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section id="demo-access" className="section-shell py-6">
        <div className="surface px-6 py-8 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow">Demo access</p>
              <h2 className="mt-4 text-3xl font-semibold">
                Launch the platform from the persona you want to demo.
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-7 text-muted-foreground">
              Each demo persona lands in the same authenticated SaaS environment, with access
              tailored to underwriting operations, executive analytics, or platform administration.
            </p>
          </div>
          <DemoAccessPanel />
        </div>
      </section>
    </main>
  );
}
