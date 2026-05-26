import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { Award, BarChart3 } from "lucide-react";
import { PageShell, Greeting, KpiCard, Card, SectionTitle } from "@/components/clarity/page";
import { ModelMetrics, useStore } from "@/lib/api-store";

export const Route = createFileRoute("/evaluation")({ component: Evaluation });

const MODELS = ["knn", "svm", "ann"] as const;
type ModelKey = (typeof MODELS)[number];
const LABEL: Record<ModelKey, string> = { knn: "KNN", svm: "SVM", ann: "ANN" };

function pct(n: number) { return `${(n * 100).toFixed(1)}%`; }

function Evaluation() {
  const train = useStore((s) => s.train);
  const [focus, setFocus] = useState<ModelKey>("knn");

  const summary = useMemo(() => {
    if (!train) return null;
    const ms = MODELS.map((k) => ({ k, ...train[k] }));
    const best = (key: keyof ModelMetrics) => ms.reduce((a, b) => (b[key] > a[key] ? b : a));
    return {
      bestAcc: best("accuracy"),
      bestPrec: best("precision"),
      bestRec: best("recall"),
      bestF1: best("f1"),
    };
  }, [train]);

  if (!train || !summary) {
    return (
      <PageShell>
        <Greeting title="Evaluation & BI Analytics" subtitle="Run training to populate this dashboard." />
        <Card className="p-10 text-center">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-primary-soft text-primary grid place-items-center mb-3">
            <BarChart3 className="h-5 w-5" />
          </div>
          <h3 className="text-base font-semibold">No model results yet</h3>
          <p className="text-sm text-muted-foreground mt-1">Train the three models to compare their performance.</p>
          <Link to="/training" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold">
            Go to training
          </Link>
        </Card>
      </PageShell>
    );
  }

  const focused = train[focus];
  const barData = MODELS.map((k) => ({
    model: LABEL[k],
    Accuracy: +(train[k].accuracy * 100).toFixed(2),
    Precision: +(train[k].precision * 100).toFixed(2),
    F1: +(train[k].f1 * 100).toFixed(2),
  }));

  const pieData = [
    { name: "True Positive", value: focused.tp, color: "var(--success)" },
    { name: "True Negative", value: focused.tn, color: "var(--primary)" },
    { name: "False Positive", value: focused.fp, color: "var(--warning)" },
    { name: "False Negative", value: focused.fn, color: "var(--destructive)" },
  ];

  return (
    <PageShell>
      <Greeting
        title="Evaluation & BI Analytics"
        subtitle="Compare predictive performance across KNN, SVM and ANN."
        action={(
          <div className="inline-flex items-center gap-2 text-xs">
            <Award className="h-4 w-4 text-warning" />
            Best model: <span className="font-semibold text-foreground">{LABEL[summary.bestAcc.k]}</span>
          </div>
        )}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Best Accuracy" value={pct(summary.bestAcc.accuracy)} sub={LABEL[summary.bestAcc.k]} tone="blue" trend="winner" />
        <KpiCard label="Top Precision" value={pct(summary.bestPrec.precision)} sub={LABEL[summary.bestPrec.k]} tone="green" trend="best" />
        <KpiCard label="Highest Recall" value={pct(summary.bestRec.recall)} sub={LABEL[summary.bestRec.k]} tone="amber" trend="best" />
        <KpiCard label="Best F1-Score" value={pct(summary.bestF1.f1)} sub={LABEL[summary.bestF1.k]} tone="red" trend="best" />
      </div>

      <div className="grid lg:grid-cols-5 gap-4">
        <Card className="p-6 lg:col-span-3">
          <SectionTitle title="Model performance comparison" sub="Accuracy, precision and F1 across classifiers." />
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} barCategoryGap={28}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="model" tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} domain={[0, 100]} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", fontSize: 12 }} cursor={{ fill: "var(--muted)" }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Accuracy" fill="var(--primary)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Precision" fill="var(--success)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="F1" fill="var(--warning)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 lg:col-span-2">
          <SectionTitle
            title="Prediction breakdown"
            sub={`Outcome distribution for ${LABEL[focus]}.`}
            action={(
              <div className="flex gap-1 rounded-lg bg-slate-50 p-1">
                {MODELS.map((m) => (
                  <button key={m} onClick={() => setFocus(m)}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-md ${focus === m ? "bg-white shadow-sm text-foreground" : "text-muted-foreground"}`}>
                    {LABEL[m]}
                  </button>
                ))}
              </div>
            )}
          />
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={95} paddingAngle={3}>
                  {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2 text-[11px]">
            {pieData.map((d) => (
              <div key={d.name} className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm" style={{ background: d.color }} />
                <span className="text-muted-foreground">{d.name}</span>
                <span className="ml-auto font-semibold">{d.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <SectionTitle title="Confusion matrices" sub="2×2 heatmaps per model (Pass vs Fail)." />
        <div className="grid md:grid-cols-3 gap-4">
          {MODELS.map((m) => <ConfusionCard key={m} label={LABEL[m]} metrics={train[m]} highlight={m === focus} onClick={() => setFocus(m)} />)}
        </div>
      </Card>
    </PageShell>
  );
}

function ConfusionCard({ label, metrics, highlight, onClick }: { label: string; metrics: ModelMetrics; highlight: boolean; onClick: () => void }) {
  const { tn, fp, fn, tp } = metrics;
  const total = tn + fp + fn + tp || 1;
  const cells = [
    { key: "tn", v: tn, l: "TN", tone: "var(--primary)" },
    { key: "fp", v: fp, l: "FP", tone: "var(--warning)" },
    { key: "fn", v: fn, l: "FN", tone: "var(--destructive)" },
    { key: "tp", v: tp, l: "TP", tone: "var(--success)" },
  ];
  return (
    <button onClick={onClick} className={`text-left rounded-2xl border p-5 transition-all bg-white ${highlight ? "border-primary shadow-sm shadow-primary/10" : "border-slate-100 hover:border-slate-200"}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm font-semibold">{label}</div>
        <div className="text-[11px] text-muted-foreground">Accuracy {(metrics.accuracy * 100).toFixed(1)}%</div>
      </div>
      <div className="grid grid-cols-[auto_1fr_1fr] gap-1 text-[11px]">
        <div />
        <div className="text-center text-muted-foreground">Pred. Fail</div>
        <div className="text-center text-muted-foreground">Pred. Pass</div>
        {/* Row 1: Actual Fail */}
        <div className="text-muted-foreground self-center pr-1 text-right">Act. Fail</div>
        <Cell2 v={cells[0].v} total={total} label={cells[0].l} tone={cells[0].tone} />
        <Cell2 v={cells[1].v} total={total} label={cells[1].l} tone={cells[1].tone} />
        {/* Row 2: Actual Pass */}
        <div className="text-muted-foreground self-center pr-1 text-right">Act. Pass</div>
        <Cell2 v={cells[2].v} total={total} label={cells[2].l} tone={cells[2].tone} />
        <Cell2 v={cells[3].v} total={total} label={cells[3].l} tone={cells[3].tone} />
      </div>
      <div className="grid grid-cols-3 gap-2 mt-4 text-[11px]">
        <Pill l="Prec." v={metrics.precision} />
        <Pill l="Rec." v={metrics.recall} />
        <Pill l="F1" v={metrics.f1} />
      </div>
    </button>
  );
}

function Cell2({ v, total, label, tone }: { v: number; total: number; label: string; tone: string }) {
  const intensity = Math.min(1, (v / total) * 2 + 0.15);
  const isStrong = intensity > 0.55;
  return (
    <div
      className="aspect-square rounded-xl flex flex-col items-center justify-center"
      style={{
        backgroundColor: `color-mix(in oklab, ${tone} ${Math.round(intensity * 100)}%, white)`,
        color: isStrong ? "white" : "var(--foreground)",
      }}
    >
      <div className="text-[10px] font-medium opacity-80">{label}</div>
      <div className="text-xl font-bold">{v}</div>
    </div>
  );
}

function Pill({ l, v }: { l: string; v: number }) {
  return (
    <div className="rounded-lg bg-slate-50 border border-slate-100 px-2 py-1.5 text-center">
      <div className="text-[10px] text-muted-foreground">{l}</div>
      <div className="text-xs font-semibold">{(v * 100).toFixed(1)}%</div>
    </div>
  );
}
