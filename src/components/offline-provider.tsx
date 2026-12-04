import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { submitCase, submitVoucher, updateCaseStatus } from "@/lib/cases.functions";
import {
  getQueuedCount,
  getQueuedOperations,
  queueOperation,
  rememberLocalCase,
  removeQueuedOperations,
} from "@/lib/offline";
import type { CaseInput, CaseRecord, VoucherInput } from "@/lib/types";

interface SaveResult<T> {
  value: T;
  queued: boolean;
}

interface OfflineContextValue {
  isOffline: boolean;
  forcedOffline: boolean;
  setForcedOffline: (offline: boolean) => void;
  pendingCount: number;
  saveCase: (input: CaseInput) => Promise<SaveResult<CaseRecord>>;
  saveVoucher: (input: VoucherInput) => Promise<SaveResult<VoucherInput>>;
  syncQueue: (pin?: string) => Promise<number>;
}

const OfflineContext = createContext<OfflineContextValue | null>(null);

export function OfflineProvider({ children }: { children: ReactNode }) {
  const submitCaseFn = useServerFn(submitCase);
  const submitVoucherFn = useServerFn(submitVoucher);
  const updateStatusFn = useServerFn(updateCaseStatus);
  const [online, setOnline] = useState(true);
  const [forcedOffline, setForcedOffline] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const isOffline = forcedOffline || !online;

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    setPendingCount(getQueuedCount());
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  const syncQueue = useCallback(
    async (pin?: string) => {
      const completed: string[] = [];
      for (const operation of getQueuedOperations()) {
        try {
          if (operation.kind === "case") await submitCaseFn({ data: operation.payload });
          if (operation.kind === "voucher") await submitVoucherFn({ data: operation.payload });
          if (operation.kind === "status") {
            if (!pin) continue;
            await updateStatusFn({ data: { ...operation.payload, pin } });
          }
          completed.push(operation.id);
        } catch {
          // Keep unsuccessful operations queued for the next explicit sync.
        }
      }
      removeQueuedOperations(completed);
      setPendingCount(getQueuedCount());
      return completed.length;
    },
    [submitCaseFn, submitVoucherFn, updateStatusFn],
  );

  useEffect(() => {
    if (!isOffline) void syncQueue();
  }, [isOffline, syncQueue]);

  const saveCase = useCallback(
    async (input: CaseInput): Promise<SaveResult<CaseRecord>> => {
      const record: CaseRecord = {
        ...input,
        id: crypto.randomUUID(),
        status: "Pending",
        created_at: new Date().toISOString(),
      };
      rememberLocalCase(record);
      if (isOffline) {
        queueOperation({ kind: "case", payload: input });
        setPendingCount(getQueuedCount());
        return { value: record, queued: true };
      }
      try {
        await submitCaseFn({ data: input });
        return { value: record, queued: false };
      } catch {
        queueOperation({ kind: "case", payload: input });
        setPendingCount(getQueuedCount());
        return { value: record, queued: true };
      }
    },
    [isOffline, submitCaseFn],
  );

  const saveVoucher = useCallback(
    async (input: VoucherInput): Promise<SaveResult<VoucherInput>> => {
      if (isOffline) {
        queueOperation({ kind: "voucher", payload: input });
        setPendingCount(getQueuedCount());
        return { value: input, queued: true };
      }
      try {
        await submitVoucherFn({ data: input });
        return { value: input, queued: false };
      } catch {
        queueOperation({ kind: "voucher", payload: input });
        setPendingCount(getQueuedCount());
        return { value: input, queued: true };
      }
    },
    [isOffline, submitVoucherFn],
  );

  const value = useMemo(
    () => ({
      isOffline,
      forcedOffline,
      setForcedOffline,
      pendingCount,
      saveCase,
      saveVoucher,
      syncQueue,
    }),
    [isOffline, forcedOffline, pendingCount, saveCase, saveVoucher, syncQueue],
  );
  return <OfflineContext.Provider value={value}>{children}</OfflineContext.Provider>;
}

export function useOffline(): OfflineContextValue {
  const value = useContext(OfflineContext);
  if (!value) throw new Error("useOffline must be used inside OfflineProvider");
  return value;
}
