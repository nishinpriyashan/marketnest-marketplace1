import { describe, expect, it } from "vitest";
import { toCsvString } from "@/lib/utilities/csv-export";

describe("CSV export utility", () => {
  it("escapes commas, quotes, and newlines safely", () => {
    const csv = toCsvString([
      {
        orderNumber: "MN-2026-100001",
        store: 'Ceylon "Tech", Hub',
        total: 12500,
      },
    ]);
    expect(csv).toContain("orderNumber,store,total");
    expect(csv).toContain('MN-2026-100001,"Ceylon ""Tech"", Hub",12500');
  });

  it("returns empty string for empty datasets", () => {
    expect(toCsvString([])).toBe("");
  });
});
