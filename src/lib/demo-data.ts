import type { CaseRecord } from "./types";

export const DEMO_CASES: CaseRecord[] = [
  {
    id: "demo-001",
    referral_code: "YE-2026-DEMO-001",
    channel: "Web App",
    city: "Addis Ababa",
    urgent_72h: true,
    is_safe_now: false,
    support_needed: ["Medical", "Shelter"],
    gps_coords: null,
    status: "Pending",
    created_at: "2026-12-04T22:30:00.000Z",
  },
  {
    id: "demo-002",
    referral_code: "USSD-2026-DEMO-002",
    channel: "USSD *384*272727#",
    city: "Adama",
    urgent_72h: true,
    is_safe_now: true,
    support_needed: ["Medical", "Psychosocial"],
    gps_coords: null,
    status: "In Progress",
    created_at: "2026-12-04T20:00:00.000Z",
  },
  {
    id: "demo-003",
    referral_code: "YE-2026-DEMO-003",
    channel: "Hidden SMS",
    city: "Dessie",
    urgent_72h: false,
    is_safe_now: true,
    support_needed: ["Legal"],
    gps_coords: null,
    status: "Referred",
    created_at: "2026-12-03T21:00:00.000Z",
  },
];

export const CENTERS = [
  {
    id: "addis",
    city: "Addis Ababa",
    query: "Tirunesh Beijing Hospital Addis Ababa Ethiopia",
  },
  { id: "adama", city: "Adama", query: "Adama Hospital Medical College Ethiopia" },
  { id: "dessie", city: "Dessie", query: "Dessie Comprehensive Specialized Hospital Ethiopia" },
  { id: "arbaminch", city: "Arbaminch", query: "Arba Minch General Hospital Ethiopia" },
] as const;
