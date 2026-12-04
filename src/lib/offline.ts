import type { CaseInput, CaseRecord, CaseStatus, VoucherInput } from "./types";
import { DEMO_CASES } from "./demo-data";

const QUEUE_KEY = "yenat-ekef-offline-queue-v1";
const CACHE_KEY = "yenat-ekef-staff-cache-v1";
const LOCAL_CASES_KEY = "yenat-ekef-local-cases-v1";

export type OfflineOperation =
  | { id: string; kind: "case"; payload: CaseInput }
  | { id: string; kind: "voucher"; payload: VoucherInput }
  | { id: string; kind: "status"; payload: { referral_code: string; status: CaseStatus } };

function readQueue(): OfflineOperation[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) ?? "[]") as OfflineOperation[];
  } catch {
    return [];
  }
}

export function queueOperation(operation: Omit<OfflineOperation, "id">): void {
  const queue = readQueue();
  queue.push({ ...operation, id: crypto.randomUUID() } as OfflineOperation);
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

export function getQueuedCount(): number {
  return readQueue().length;
}

export function getQueuedOperations(): OfflineOperation[] {
  return readQueue();
}

export function removeQueuedOperations(ids: string[]): void {
  const remaining = readQueue().filter((operation) => !ids.includes(operation.id));
  localStorage.setItem(QUEUE_KEY, JSON.stringify(remaining));
}

export function rememberLocalCase(record: CaseRecord): void {
  const current = getLocalCases().filter((item) => item.referral_code !== record.referral_code);
  localStorage.setItem(LOCAL_CASES_KEY, JSON.stringify([record, ...current].slice(0, 50)));
}

export function getLocalCases(): CaseRecord[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(LOCAL_CASES_KEY) ?? "[]") as CaseRecord[];
  } catch {
    return [];
  }
}

export function findLocalCase(referralCode: string): CaseRecord | null {
  return getLocalCases().find((item) => item.referral_code === referralCode) ?? null;
}

export function cacheStaffCases(cases: CaseRecord[]): void {
  localStorage.setItem(CACHE_KEY, JSON.stringify(cases.slice(0, 100)));
}

export function getOfflineCases(): CaseRecord[] {
  if (typeof window === "undefined") return DEMO_CASES;
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "[]") as CaseRecord[];
    const merged = [...getLocalCases(), ...cached, ...DEMO_CASES];
    return Array.from(new Map(merged.map((item) => [item.referral_code, item])).values()).sort((a, b) => {
      if (a.urgent_72h !== b.urgent_72h) return a.urgent_72h ? -1 : 1;
      return b.created_at.localeCompare(a.created_at);
    });
  } catch {
    return DEMO_CASES;
  }
}

export function updateOfflineCase(referralCode: string, status: CaseStatus): CaseRecord[] {
  const cases = getOfflineCases().map((item) => (item.referral_code === referralCode ? { ...item, status } : item));
  cacheStaffCases(cases);
  const local = getLocalCases().map((item) => (item.referral_code === referralCode ? { ...item, status } : item));
  localStorage.setItem(LOCAL_CASES_KEY, JSON.stringify(local));
  return cases;
}
