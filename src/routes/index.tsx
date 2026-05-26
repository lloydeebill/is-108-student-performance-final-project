import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Database, SlidersHorizontal, Brain, LineChart } from "lucide-react";
import { PageShell, Greeting, KpiCard, Card } from "@/components/clarity/page";
import { useStore } from "@/lib/api-store";

export const Route = createFileRoute("/")({ component: Overview });

function Overview() {
  const upload = useStore((s) => s.upload);
  const pre = useStore((s) => s.preprocess);
  const train = useStore((s) => s.train);

  const best = train
    ? (["knn", "svm", "ann"] as const)
        .map((k) => ({ k, ...train[k] }))
        .sort((a, b) => b.accuracy - a.accuracy)[0]
    : null;

  return (
    <PageShell>
      <Greeting
        title="Hello Professor 👋"
        subtitle="Here's an overview of your predictive modeling system."
      />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Dataset Rows" value={upload?.rows ?? "—"} sub="Student records" tone="blue" trend={upload ? "loaded" : "no data"} />
        <KpiCard label="Features Available" value={upload?.features ?? "—"} sub="After ingestion" tone="amber" trend={upload ? "ready" : "pending"} />
        <KpiCard label="Pipeline Status" value={pre ? "Ready" : "Idle"} sub={pre ? `${pre.scaling_method} • ${Math.round((1 - pre.test_size) * 100)}/${Math.round(pre.test_size * 100)}` : "Run preprocessing"} tone={pre ? "green" : "slate"} trend={pre ? "ok" : "—"} />
        <KpiCard label="Best Model" value={best ? best.k.toUpperCase() : "—"} sub={best ? `${(best.accuracy * 100).toFixed(1)}% accuracy` : "Train models"} tone={best ? "green" : "slate"} trend={best ? "↑" : "—"} />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="p-6">
          <h3 className="text-base font-semibold">Predictive modeling workflow</h3>
          <p className="text-sm text-muted-foreground mt-1">Follow the four steps below to evaluate KNN, SVM, and ANN against your student cohort.</p>
          <div className="mt-5 space-y-3">
            {[
              { to: "/dataset", icon: Database, t: "1. Dataset Explorer", d: "Upload the UCI Student Performance CSV." },
              { to: "/preprocessing", icon: SlidersHorizontal, t: "2. Preprocessing", d: "Bin G3 into Pass/Fail and scale features." },
              { to: "/training", icon: Brain, t: "3. Model Training", d: "Tune KNN, SVM and ANN hyperparameters." },
              { to: "/evaluation", icon: LineChart, t: "4. Evaluation & BI", d: "Compare metrics and confusion matrices." },
            ].map((s) => (
              <Link key={s.to} to={s.to} className="group flex items-center gap-4 rounded-xl border border-slate-100 p-3 hover:bg-slate-50 transition-colors">
                <div className="h-10 w-10 rounded-xl bg-primary-soft text-primary grid place-items-center"><s.icon className="h-4 w-4" /></div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold">{s.t}</div>
                  <div className="text-xs text-muted-foreground">{s.d}</div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
              </Link>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-base font-semibold">Backend connection</h3>
          <p className="text-sm text-muted-foreground mt-1">All actions communicate with the local FastAPI server.</p>
          <div className="mt-5 rounded-xl bg-slate-900 text-slate-100 px-4 py-3 font-mono text-xs">
            http://127.0.0.1:8000
          </div>
          <ul className="mt-4 space-y-2 text-xs">
            <li className="flex justify-between"><span className="text-muted-foreground">POST /upload</span><span className="font-medium">Dataset ingestion</span></li>
            <li className="flex justify-between"><span className="text-muted-foreground">POST /preprocess</span><span className="font-medium">Scale + split</span></li>
            <li className="flex justify-between"><span className="text-muted-foreground">POST /train</span><span className="font-medium">KNN • SVM • ANN</span></li>
          </ul>
          <p className="mt-5 text-xs text-muted-foreground">Make sure the Python service is running locally before triggering actions.</p>
        </Card>
      </div>
    </PageShell>
  );
}
