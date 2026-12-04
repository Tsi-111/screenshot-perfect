export const LANGUAGES = ["am", "om", "ti", "en"] as const;
export type Language = (typeof LANGUAGES)[number];

export const CITIES = ["Addis Ababa", "Adama", "Dessie", "Arbaminch"] as const;
export const SUPPORT_OPTIONS = ["Medical", "Psychosocial", "Legal", "Shelter", "Online Harassment"] as const;
export const CASE_STATUSES = ["Pending", "In Progress", "Referred", "Completed"] as const;
export const LIFE_ROLES = ["Housewife / Mother", "Domestic Worker", "Student", "Employed"] as const;
export const VOUCHER_PATHWAYS = ["Savings", "Micro-Loan", "Livelihood Grant"] as const;

export type City = (typeof CITIES)[number];
export type SupportOption = (typeof SUPPORT_OPTIONS)[number];
export type CaseStatus = (typeof CASE_STATUSES)[number];
export type LifeRole = (typeof LIFE_ROLES)[number];
export type VoucherPathway = (typeof VOUCHER_PATHWAYS)[number];
export type CaseChannel = "Web App" | "Hidden SMS" | "USSD *384*272727#" | "Bystander";

export interface CaseInput {
  referral_code: string;
  channel: CaseChannel;
  city: City;
  urgent_72h: boolean;
  is_safe_now: boolean | null;
  support_needed: SupportOption[];
  gps_coords: string | null;
}

export interface CaseRecord extends CaseInput {
  id: string;
  status: CaseStatus;
  created_at: string;
}

export interface VoucherInput {
  voucher_code: string;
  referral_code: string;
  life_role: LifeRole;
  pathway: VoucherPathway;
}

export interface VerificationRecord {
  referral_code: string;
  city: City;
  urgent_72h: boolean;
  support_needed: SupportOption[];
  status: CaseStatus;
}
