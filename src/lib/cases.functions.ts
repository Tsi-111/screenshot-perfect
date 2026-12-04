import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { caseInputSchema, referralSchema, statusUpdateSchema, voucherInputSchema } from "./schemas";
import { CASE_STATUSES, type CaseRecord, type CaseStatus } from "./types";
import { nextCaseStatus } from "./safety";

const caseRecordSchema = caseInputSchema.extend({
  id: z.string(),
  status: z.enum(CASE_STATUSES),
  created_at: z.string(),
});

function publicFetch(key: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(init?.headers);
    if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
      headers.delete("Authorization");
    }
    headers.set("apikey", key);
    return fetch(input, { ...init, headers });
  };
}

export const submitCase = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => caseInputSchema.parse(input))
  .handler(async ({ data }) => {
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    const url = process.env["SUPABASE_URL"];
    if (!key || !url) throw new Error("REPORT_SAVE_FAILED");
    const client = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: publicFetch(key) },
    });
    const { error } = await client.from("cases").insert({ ...data, status: "Pending" });
    if (error) throw new Error("REPORT_SAVE_FAILED");
    return { saved: true as const, referralCode: data.referral_code };
  });

export const submitVoucher = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => voucherInputSchema.parse(input))
  .handler(async ({ data }) => {
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    const url = process.env["SUPABASE_URL"];
    if (!key || !url) throw new Error("VOUCHER_SAVE_FAILED");
    const client = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: publicFetch(key) },
    });
    const { error } = await client.from("enat_bank_vouchers").insert(data);
    if (error) throw new Error("VOUCHER_SAVE_FAILED");
    return { saved: true as const, voucherCode: data.voucher_code };
  });

export const verifyCase = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ referralCode: referralSchema }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("cases")
      .select("referral_code, city, urgent_72h, support_needed, status")
      .eq("referral_code", data.referralCode)
      .maybeSingle();
    if (error) throw new Error("VERIFICATION_FAILED");
    if (!row) return null;
    return z
      .object({
        referral_code: referralSchema,
        city: caseInputSchema.shape.city,
        urgent_72h: z.boolean(),
        support_needed: caseInputSchema.shape.support_needed,
        status: z.enum(CASE_STATUSES),
      })
      .parse(row);
  });

export const listCases = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ pin: z.string().length(4) }).parse(input))
  .handler(async ({ data }) => {
    if (!process.env["CASE_WORKER_PIN"] || data.pin !== process.env["CASE_WORKER_PIN"]) {
      throw new Error("STAFF_UNAUTHORIZED");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("cases")
      .select("id, referral_code, channel, city, urgent_72h, is_safe_now, support_needed, gps_coords, status, created_at")
      .order("urgent_72h", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new Error("CASE_LIST_FAILED");
    return z.array(caseRecordSchema).parse(rows) as CaseRecord[];
  });

export const updateCaseStatus = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => statusUpdateSchema.parse(input))
  .handler(async ({ data }) => {
    if (!process.env["CASE_WORKER_PIN"] || data.pin !== process.env["CASE_WORKER_PIN"]) {
      throw new Error("STAFF_UNAUTHORIZED");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: current, error: readError } = await supabaseAdmin
      .from("cases")
      .select("status")
      .eq("referral_code", data.referral_code)
      .single();
    if (readError || !current) throw new Error("CASE_NOT_FOUND");
    const next = nextCaseStatus(current.status as CaseStatus);
    if (next !== data.status) throw new Error("INVALID_STATUS_TRANSITION");
    const { error } = await supabaseAdmin
      .from("cases")
      .update({ status: data.status })
      .eq("referral_code", data.referral_code);
    if (error) throw new Error("CASE_UPDATE_FAILED");
    return { updated: true as const, status: data.status };
  });
