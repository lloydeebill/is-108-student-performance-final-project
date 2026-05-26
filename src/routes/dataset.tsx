import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { UploadCloud, FileSpreadsheet, Filter, Download, Search, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { PageShell, Greeting, KpiCard, Card, SectionTitle } from "@/components/clarity/page";
import { API_BASE, store, useStore, UploadResponse } from "@/lib/api-store";

export const Route = createFileRoute("/dataset")({ component: DatasetExplorer });

function DatasetExplorer() {
  const data = useStore((s) => s.upload);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const [query, setQuery] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    setBusy(true); setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`${API_BASE}/upload`, { method: "POST", body: fd });
      if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
      const json = (await res.json()) as UploadResponse;
      store.set({ upload: { ...json, filename: file.name } });
    } catch (e: any) {
      setError(e?.message ?? "Could not reach http://127.0.0.1:8000");
    } finally {
      setBusy(false);
    }
  }

  const rows = data?.preview ?? [];
  const cols = data?.columns ?? (rows[0] ? Object.keys(rows[0]) : []);
  const filtered = query
    ? rows.filter((r) => Object.values(r).some((v) => String(v ?? "").toLowerCase().includes(query.toLowerCase())))
    : rows;

  function exportCsv() {
    if (!rows.length) return;
    const header = cols.join(",");
    const body = rows.map((r) => cols.map((c) => JSON.stringify(r[c] ?? "")).join(",")).join("\n");
    const blob = new Blob([header + "\n" + body], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "dataset-preview.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <PageShell>
      <Greeting
        title="Dataset Explorer"
        subtitle="Upload the UCI Student Performance CSV and inspect the cohort."
        action={data && (
          <div className="text-xs text-muted-foreground">
            Loaded <span className="font-medium text-foreground">{data.filename}</span>
          </div>
        )}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total Rows" value={data?.rows ?? "—"} sub="Student records" tone="blue" trend={data ? "loaded" : "—"} />
        <KpiCard label="Total Features" value={data?.features ?? "—"} sub="Columns parsed" tone="amber" trend={data ? "ok" : "—"} />
        <KpiCard label="Categorical" value={data?.categorical ?? "—"} sub="String/Boolean" tone="red" trend={data ? "encode" : "—"} />
        <KpiCard label="Numerical" value={data?.numerical ?? "—"} sub="Int/Float" tone="green" trend={data ? "scale" : "—"} />
      </div>

      <Card className="p-6">
        <SectionTitle title="Data ingestion" sub="Drop a CSV file or browse. Sent as POST /upload." />
        <div
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault(); setDrag(false);
            const f = e.dataTransfer.files?.[0]; if (f) upload(f);
          }}
          onClick={() => fileRef.current?.click()}
          className={`cursor-pointer rounded-2xl border-2 border-dashed transition-all px-8 py-12 flex flex-col items-center justify-center text-center ${
            drag ? "border-primary bg-primary-soft" : "border-slate-200 hover:border-primary/40 hover:bg-slate-50"
          }`}
        >
          <div className="h-12 w-12 rounded-2xl bg-primary-soft text-primary grid place-items-center mb-3">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <UploadCloud className="h-5 w-5" />}
          </div>
          <div className="text-sm font-semibold">{busy ? "Uploading..." : "Drop CSV here or click to browse"}</div>
          <div className="text-xs text-muted-foreground mt-1">Accepts UCI student-mat.csv / student-por.csv (~395 rows, 33 columns)</div>
          <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); }} />
        </div>
        {error && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-destructive/5 border border-destructive/20 px-3 py-2 text-xs text-destructive">
            <AlertCircle className="h-3.5 w-3.5 mt-0.5" /> {error}
          </div>
        )}
        {data && !error && (
          <div className="mt-3 flex items-center gap-2 text-xs text-success">
            <CheckCircle2 className="h-3.5 w-3.5" /> Dataset received successfully.
          </div>
        )}
      </Card>

      <Card className="overflow-hidden">
        <div className="p-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-base font-semibold">All Students Data</h2>
            <span className="text-xs text-muted-foreground">{filtered.length} rows shown</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
              <Search className="h-3.5 w-3.5 text-muted-foreground" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search here..." className="bg-transparent text-sm focus:outline-none w-44" />
            </div>
            <button className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium hover:bg-slate-50">
              <Filter className="h-3.5 w-3.5" /> Filter
            </button>
            <button onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-xl bg-primary text-primary-foreground px-3.5 py-2 text-xs font-semibold hover:bg-primary/90 shadow-sm shadow-primary/20">
              <Download className="h-3.5 w-3.5" /> Import / Export
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          {rows.length === 0 ? (
            <div className="px-6 py-16 text-center text-sm text-muted-foreground">No data yet — upload a CSV to populate the table.</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-slate-50/60">
                <tr>
                  {cols.map((c) => (
                    <th key={c} className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-4 py-3">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 50).map((r, i) => (
                  <tr key={i} className="border-t border-slate-100 hover:bg-slate-50/60">
                    {cols.map((c) => (
                      <td key={c} className="px-4 py-2.5 text-slate-700 whitespace-nowrap">{String(r[c] ?? "")}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </PageShell>
  );
}
