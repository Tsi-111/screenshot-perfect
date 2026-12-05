import { randomUUID } from "node:crypto";
import { loadEnv } from "vite";
import { describe, expect, it } from "vitest";

// Opt in because the successful request creates one fictional voucher.
const enabled = process.env["VOUCHER_RLS_INTEGRATION"] === "1";
const env = loadEnv("test", process.cwd(), "");

function voucher() {
  return {
    voucher_code: `ENAT-EKEF-TEST-${randomUUID().toUpperCase()}`,
    referral_code: "YE-2026-SECURITY-TEST",
    life_role: "Student",
    pathway: "Savings",
  };
}

async function insert(overrides: Record<string, string> = {}) {
  const url = env["SUPABASE_URL"];
  const key = env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Integration test requires backend configuration");
  return fetch(`${url}/rest/v1/enat_bank_vouchers`, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({ ...voucher(), ...overrides }),
  });
}

describe.skipIf(!enabled)("Anonymous voucher database rules", () => {
  it("accepts a valid fictional voucher without a session", async () => {
    expect((await insert()).status).toBe(201);
  });

  it.each([
    ["voucher_code", "INVALID"],
    ["voucher_code", `ENAT-EKEF-${"A".repeat(51)}`],
    ["referral_code", "INVALID"],
    ["referral_code", `YE-2026-${"A".repeat(53)}`],
    ["life_role", "Unapproved role"],
    ["pathway", "Unapproved pathway"],
  ])("rejects invalid %s (%s) at the database boundary", async (field, value) => {
    const response = await insert({ [field]: value });
    expect(response.status).toBe(401);
    const result: unknown = await response.json();
    expect(result).toMatchObject({ code: "42501" });
  });
});