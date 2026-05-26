import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Brain, Loader2, CheckCircle2, AlertCircle, Cpu, Network, Zap } from "lucide-react";
import { PageShell, Greeting, KpiCard, Card, SectionTitle } from "@/components/clarity/page";
import { API_BASE, store, TrainResponse, useStore } from "@/lib/api-store";

export const Route = createFileRoute("/training")({ component: Training });

function Training() {
  const params = useStore((s) => s.trainParams);
  const train = useStore((s) => s.train);
  const pre = useStore((s) => s.preprocess);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function setP<K extends keyof typeof params>(k: K, v: (typeof params)[K]) {
    store.set({ trainParams: { ...params, [k]: v } });
  }

  async function runTraining() {
    setBusy(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("knn_k", String(params.knn_k));
      fd.append("svm_kernel", params.svm_kernel);
      fd.append("ann_epochs", String(params.ann_epochs));

      const res = await fetch(`${API_BASE}/train`, { method: "POST", body: fd });
      if (!res.ok) throw new Error(`Training failed: ${res.status}`);

      const json = await res.json();

      // Error handling check if Python backend returned an error message wrapper
      if (json.status === "error") {
        throw new Error(json.message || "Backend calculation error");
      }

      // Extract the metrics dictionary safely or fallback to structural properties
      const metricsPayload = json.metrics ? json.metrics : json;
      store.set({ train: metricsPayload as TrainResponse });
    } catch (e: any) {
      setError(e?.message ?? "Could not reach FastAPI server");
    } finally {
      setBusy(false);
    }
  }

  return (
    <PageShell>
      <Greeting
        title="Model Training Hub"
        subtitle="Configure hyperparameters and train KNN, SVM, and ANN in one pass."
        action={
          train && (
            <Link to="/evaluation" className="text-xs text-primary font-semibold hover:underline">
              View results →
            </Link>
          )
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="KNN Neighbors"
          value={params.knn_k}
          sub="K value"
          tone="blue"
          trend="distance"
        />
        <KpiCard
          label="SVM Kernel"
          value={params.svm_kernel.toUpperCase()}
          sub="Decision boundary"
          tone="amber"
          trend="margin"
        />
        <KpiCard
          label="ANN Epochs"
          value={params.ann_epochs}
          sub="Training passes"
          tone="green"
          trend="MLP"
        />
        <KpiCard
          label="Pipeline"
          value={pre ? "Ready" : "Not run"}
          sub={pre ? `${pre.scaling_method}` : "Run preprocessing"}
          tone={pre ? "green" : "red"}
          trend={pre ? "✓" : "!"}
        />
      </div>

      {!pre && (
        <div className="rounded-2xl border border-amber-200 bg-warning/10 px-4 py-3 text-sm flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-warning" />
          Run the preprocessing pipeline before training.
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-4">
        {/* KNN */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-primary-soft text-primary grid place-items-center">
              <Cpu className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">K-Nearest Neighbor</h3>
              <p className="text-xs text-muted-foreground">Lazy learner • distance based</p>
            </div>
          </div>
          <label className="text-xs font-medium text-muted-foreground">K Neighbors</label>
          <div className="flex items-center gap-3 mt-2">
            <input
              type="range"
              min={1}
              max={25}
              step={1}
              value={params.knn_k}
              onChange={(e) => setP("knn_k", Number(e.target.value))}
              className="flex-1 accent-[color:var(--primary)]"
            />
            <div className="w-12 text-center text-sm font-bold rounded-lg bg-slate-50 border border-slate-100 py-1">
              {params.knn_k}
            </div>
          </div>
          <div className="mt-4 text-[11px] text-muted-foreground">
            Odd values reduce ties on binary targets.
          </div>
        </Card>

        {/* SVM */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-warning/15 text-warning grid place-items-center">
              <Zap className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Support Vector Machine</h3>
              <p className="text-xs text-muted-foreground">Maximum-margin classifier</p>
            </div>
          </div>
          <label className="text-xs font-medium text-muted-foreground">Kernel</label>
          <select
            value={params.svm_kernel}
            onChange={(e) => setP("svm_kernel", e.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="linear">linear</option>
            <option value="rbf">rbf (Gaussian)</option>
            <option value="poly">poly</option>
            <option value="sigmoid">sigmoid</option>
          </select>
          <div className="mt-4 text-[11px] text-muted-foreground">
            RBF generally performs best on tabular cohorts.
          </div>
        </Card>

        {/* ANN */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-success/15 text-success grid place-items-center">
              <Network className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Artificial Neural Network</h3>
              <p className="text-xs text-muted-foreground">Multilayer perceptron</p>
            </div>
          </div>
          <label className="text-xs font-medium text-muted-foreground">Epochs</label>
          <input
            type="number"
            min={1}
            max={500}
            value={params.ann_epochs}
            onChange={(e) => setP("ann_epochs", Math.max(1, Number(e.target.value) || 1))}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <div className="mt-4 text-[11px] text-muted-foreground">
            More epochs improve fit but risk overfitting.
          </div>
        </Card>
      </div>

      <Card className="p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary-soft text-primary grid place-items-center">
            <Brain className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-semibold">Train and Compare Models</div>
            <div className="text-xs text-muted-foreground">
              POST /train with knn_k={params.knn_k}, svm_kernel="{params.svm_kernel}", ann_epochs=
              {params.ann_epochs}.
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {train && !error && (
            <span className="text-xs text-success inline-flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" /> Trained
            </span>
          )}
          {error && (
            <span className="text-xs text-destructive inline-flex items-center gap-1">
              <AlertCircle className="h-3.5 w-3.5" /> {error}
            </span>
          )}
          <button
            onClick={runTraining}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-5 py-2.5 text-sm font-semibold shadow-sm shadow-primary/20 hover:bg-primary/90 disabled:opacity-60 cursor-pointer"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Brain className="h-4 w-4" />}
            {busy ? "Training models..." : "Train and Compare Models"}
          </button>
        </div>
      </Card>
    </PageShell>
  );
}
