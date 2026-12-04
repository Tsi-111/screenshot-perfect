import { z } from "zod";
import { CASE_STATUSES, CITIES, LIFE_ROLES, SUPPORT_OPTIONS, VOUCHER_PATHWAYS } from "./types";

export const caseInputSchema = z.object({
  referral_code: z.string().regex(/^(YE|USSD)-2026-[A-Z0-9-]+$/).max(60),
  channel: z.enum(["Web App", "Hidden SMS", "USSD *384*272727#", "Bystander"]),
  city: z.enum(CITIES),
  urgent_72h: z.boolean(),
  is_safe_now: z.boolean().nullable(),
  support_needed: z.array(z.enum(SUPPORT_OPTIONS)).min(1).max(5),
  gps_coords: z.string().max(80).nullable(),
});

export const voucherInputSchema = z.object({
  voucher_code: z.string().regex(/^ENAT-EKEF-[A-Z0-9-]+$/).max(60),
  referral_code: z.string().regex(/^(YE|USSD)-2026-[A-Z0-9-]+$/).max(60),
  life_role: z.enum(LIFE_ROLES),
  pathway: z.enum(VOUCHER_PATHWAYS),
});

export const staffPinSchema = z.string().regex(/^2026$/);
export const referralSchema = z.string().regex(/^(YE|USSD)-2026-[A-Z0-9-]+$/).max(60);
export const statusUpdateSchema = z.object({
  pin: staffPinSchema,
  referral_code: referralSchema,
  status: z.enum(CASE_STATUSES),
});
