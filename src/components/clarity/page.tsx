import { ReactNode } from "react";

export function PageShell({ children }: { children: ReactNode }) {
  return <div className="p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto w-full">{children}</div>;
}

export function Greeting({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

type Tone = "blue" | "green" | "amber" | "red" | "slate";
const toneMap: Record<Tone, { dot: string; trend: string }> = {
  blue: { dot: "bg-primary", trend: "text-primary" },
  green: { dot: "bg-success", trend: "text-success" },
  amber: { dot: "bg-warning", trend: "text-warning" },
  red: { dot: "bg-destructive", trend: "text-destructive" },
  slate: { dot: "bg-slate-400", trend: "text-slate-500" },
};

export function KpiCard({
  label, value, sub, tone = "blue", trend,
}: { label: string; value: ReactNode; sub?: string; tone?: Tone; trend?: string }) {
  const t = toneMap[tone];
  return (
    <div className="bg-card rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <span className={`h-2 w-2 rounded-full ${t.dot}`} />
      </div>
      <div className="text-3xl font-bold tracking-tight">{value}</div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{sub}</span>
        {trend && <span className={`font-medium ${t.trend}`}>{trend}</span>}
      </div>
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`bg-card rounded-2xl border border-slate-100 shadow-sm ${className}`}>{children}</div>;
}

export function SectionTitle({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-4">
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
      {action}
    </div>
  );
}
