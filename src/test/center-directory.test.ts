import { describe, expect, it } from "vitest";
import { filterCenters } from "@/lib/center-directory";

describe("center category filters", () => {
  it("shows all seven illustrative centers by default", () => { expect(filterCenters("all")).toHaveLength(7); });
  it.each(["oneStop", "police", "medical", "legal"] as const)("shows only %s facilities", (category) => {
    const centers = filterCenters(category);
    expect(centers.length).toBeGreaterThan(0);
    expect(centers.every((center) => center.category === category)).toBe(true);
    expect(centers.length).toBeLessThan(filterCenters("all").length);
  });
});