import { CASE_STATUSES, type CaseStatus } from "./types";

const CRISIS_PHRASES = [
  "i want to die",
  "i want to kill myself",
  "kill myself",
  "end my life",
  "suicide",
  "መሞት እፈልጋለሁ",
  "ራሴን መጉዳት",
  "ራሴን ልገድል",
  "du'a barbaada",
  "of ajjeesuu",
  "of du'uu",
  "ምሞት እደሊ",
  "ነፍሰይ ምቕታል",
  "ነፍሰይ ክቕትል",
];

export function containsCrisisPhrase(message: string): boolean {
  const normalized = message.trim().toLocaleLowerCase();
  return CRISIS_PHRASES.some((phrase) => normalized.includes(phrase));
}

export function nextCaseStatus(status: CaseStatus): CaseStatus | null {
  const index = CASE_STATUSES.indexOf(status);
  return CASE_STATUSES[index + 1] ?? null;
}

export function makeReferralCode(prefix: "YE" | "USSD" = "YE"): string {
  const id = crypto.randomUUID().replaceAll("-", "").slice(0, 10).toUpperCase();
  return `${prefix}-2026-${id}`;
}

export function makeVoucherCode(): string {
  const id = crypto.randomUUID().replaceAll("-", "").slice(0, 10).toUpperCase();
  return `ENAT-EKEF-${id}`;
}
