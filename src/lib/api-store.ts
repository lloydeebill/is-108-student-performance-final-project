import { useSyncExternalStore } from "react";

export type DatasetPreviewRow = Record<string, string | number | null>;

export interface UploadResponse {
  rows: number;
  features: number;
  categorical: number;
  numerical: number;
  columns: string[];
  preview: DatasetPreviewRow[];
  filename?: string;
}

export interface PreprocessResponse {
  status: string;
  test_size: number;
  scaling_method: string;
  encoded_features: number;
  target_type: string;
  pass_count?: number;
  fail_count?: number;
  missing_handled?: number;
}

export interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  tn: number;
  fp: number;
  fn: number;
  tp: number;
}

export interface TrainResponse {
  knn: ModelMetrics;
  svm: ModelMetrics;
  ann: ModelMetrics;
  status?: string;
  message?: string;
}

interface StoreState {
  upload: UploadResponse | null;
  preprocess: PreprocessResponse | null;
  train: TrainResponse | null;
  trainParams: { knn_k: number; svm_kernel: string; ann_epochs: number };
  preprocessParams: { test_size: number; scaling_method: string };
}

const listeners = new Set<() => void>();
let state: StoreState = {
  upload: null,
  preprocess: null,
  train: null,
  trainParams: { knn_k: 5, svm_kernel: "rbf", ann_epochs: 50 },
  preprocessParams: { test_size: 0.2, scaling_method: "standard" },
};

function emit() {
  for (const l of listeners) l();
}

export const store = {
  get: () => state,
  set: (patch: Partial<StoreState>) => {
    state = { ...state, ...patch };
    emit();
  },
  subscribe: (cb: () => void) => {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
};

export function useStore<T>(selector: (s: StoreState) => T): T {
  return useSyncExternalStore(
    store.subscribe,
    () => selector(state),
    () => selector(state),
  );
}

export const API_BASE = "http://127.0.0.1:8000";
