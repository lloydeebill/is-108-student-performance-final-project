import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, Loader2, AlertCircle, Sparkles, Layers, Scale, Split } from "lucide-react";
import { PageShell, Greeting, KpiCard, Card, SectionTitle } from "@/components/clarity/page";
import { API_BASE, PreprocessResponse, store, useStore } from "@/lib/api-store";

export const Route = createFileRoute("/preprocessing")({ component: Preprocessing });

function Preprocessing() {
  const upload = useStore((s) => s.upload);
  const pre = useStore((s) => s.preprocess);
  const params = useStore((s) => s.preprocessParams);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function setParam<K extends keyof typeof params>(k: K, v: (typeof params)[K]) {
    store.set({ preprocessParams: { ...params, [k]: v } });
  }

  async function run() {
    setBusy(true); setError(null);
    try {
      const fd = new FormData();
      fd.append("test_size", String(params.test_size));
      fd.append("scaling_method", params.scaling_method);
      const res = await fetch(`${API_BASE}/preprocess`, { method: "POST", body: fd });
      if (!res.ok) throw new Error(`Preprocess failed: ${res.status}`);
      const json = (await res.json()) as PreprocessResponse;
      store.set({ preprocess: json });
    } catch (e: any) {
      setError(e?.message ?? "Could not reach FastAPI");
    } finally {
      setBusy(false);
    }
  }

  const trainPct = Math.round((1 - params.test_size) * 100);

  return (
    <PageShell>
      <Greeting
        title="Data Preprocessing Pipeline"
        subtitle="Encode features, bin G3 into Pass/Fail, and split the cohort for training."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Target Type" value="Binary" sub="Pass / Fail" tone="blue" trend="G3 ≥ 10" />
        <KpiCard label="Split Ratio" value={`${trainPct}/${100 - trainPct}`} sub="Train / Test" tone="amber" trend="80/20 default" />
        <KpiCard label="Encoded Features" value={pre?.encoded_features ?? "—"} sub="One-hot expansion" tone="green" trend={pre ? "ok" : "—"} />
        <KpiCard label="Pipeline Status" value={pre ? "Ready" : "Idle"} sub={pre ? pre.scaling_method : "Not run"} tone={pre ? "green" : "slate"} trend={pre ? "✓" : "—"} />
      </div>

      {!upload && (
        <div className="rounded-2xl border border-amber-200 bg-warning/10 px-4 py-3 text-sm flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-warning" />
          Upload a dataset first in the Dataset Explorer.
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="p-6">
          <SectionTitle title="Missing Value Handling" sub="Automatically imputed during the pipeline." />
          <div className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-100 px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-success/15 text-success grid place-items-center"><CheckCircle2 className="h-4 w-4" /></div>
              <div>
                <div className="text-sm font-semibold">Imputation enabled</div>
                <div className="text-xs text-muted-foreground">Median for numeric, mode for categorical.</div>
              </div>
            </div>
            <span className="text-[11px] font-medium px-2 py-1 rounded-full bg-success/10 text-success">Active</span>
          </div>
        </Card>

        <Card className="p-6">
          <SectionTitle title="Target Classification Rule" sub="Applied to the final grade G3." />
          <div className="rounded-xl bg-primary-soft/60 border border-primary/20 px-4 py-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-primary">
              <Sparkles className="h-4 w-4" /> G3 binarisation
            </div>
            <p className="text-xs text-slate-700 mt-2">
              The numeric grade <code className="px-1.5 py-0.5 rounded bg-white text-primary font-mono">G3</code> is binned into:
            </p>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <div className="rounded-lg bg-white border border-slate-100 px-3 py-2.5">
                <div className="text-[11px] text-muted-foreground">Pass</div>
                <div className="text-sm font-semibold text-success">G3 ≥ 10</div>
              </div>
              <div className="rounded-lg bg-white border border-slate-100 px-3 py-2.5">
                <div className="text-[11px] text-muted-foreground">Fail</div>
                <div className="text-sm font-semibold text-destructive">G3 &lt; 10</div>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <SectionTitle title="Feature Scaling" sub="Choose how numeric features are normalised." />
          <div className="grid grid-cols-2 gap-3">
            {([
              { v: "standard", t: "Standard Scaling", d: "Zero mean, unit variance" },
              { v: "minmax", t: "MinMax Scaling", d: "Rescale to [0, 1]" },
            ] as const).map((opt) => {
              const active = params.scaling_method === opt.v;
              return (
                <button
                  key={opt.v}
                  onClick={() => setParam("scaling_method", opt.v)}
                  className={`text-left rounded-xl border px-4 py-3 transition-all ${
                    active ? "border-primary bg-primary-soft" : "border-slate-100 hover:border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Scale className={`h-4 w-4 ${active ? "text-primary" : "text-muted-foreground"}`} />
                    <div className="text-sm font-semibold">{opt.t}</div>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">{opt.d}</div>
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="p-6">
          <SectionTitle title="Train / Test Split" sub="Slide to adjust the test fraction." />
          <div className="flex items-center gap-3">
            <Split className="h-4 w-4 text-muted-foreground" />
            <input
              type="range" min={10} max={40} step={5}
              value={Math.round(params.test_size * 100)}
              onChange={(e) => setParam("test_size", Number(e.target.value) / 100)}
              className="flex-1 accent-[color:var(--primary)]"
            />
            <div className="w-20 text-right">
              <div className="text-sm font-semibold">{trainPct} / {100 - trainPct}</div>
              <div className="text-[11px] text-muted-foreground">train / test</div>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary-soft text-primary grid place-items-center"><Layers className="h-4 w-4" /></div>
          <div>
            <div className="text-sm font-semibold">Run Preprocessing Pipeline</div>
            <div className="text-xs text-muted-foreground">Sends test_size = {params.test_size.toFixed(2)} and scaling_method = "{params.scaling_method}" to /preprocess.</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {pre && !error && <span className="text-xs text-success inline-flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> Completed</span>}
          {error && <span className="text-xs text-destructive inline-flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5" /> {error}</span>}
          <button
            onClick={run} disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-4 py-2.5 text-sm font-semibold shadow-sm shadow-primary/20 hover:bg-primary/90 disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Run Preprocessing Pipeline
          </button>
        </div>
      </Card>
    </PageShell>
  );
}
