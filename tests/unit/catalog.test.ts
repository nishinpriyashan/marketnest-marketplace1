import { describe, expect, it } from "vitest";
import { getSearchSuggestions, listProducts } from "@/services/catalog.service";

describe("catalog service", () => {
  it("filters products by category and price range", async () => {
    const res = await listProducts({
      category: "mobile-phones",
      minPrice: 100000,
      maxPrice: 500000,
    });
    expect(res.items.length).toBeGreaterThan(0);
    expect(res.items.every((p) => p.categoryId === "mobile-phones")).toBe(true);
    expect(
      res.items.every(
        (p) => p.effectivePrice >= 100000 && p.effectivePrice <= 500000
      )
    ).toBe(true);
  });

  it("sorts products by price ascending and descending", async () => {
    const asc = await listProducts({ sort: "price_asc", pageSize: 20 });
    for (let i = 1; i < asc.items.length; i++) {
      expect(asc.items[i]!.effectivePrice).toBeGreaterThanOrEqual(
        asc.items[i - 1]!.effectivePrice
      );
    }

    const desc = await listProducts({ sort: "price_desc", pageSize: 20 });
    for (let i = 1; i < desc.items.length; i++) {
      expect(desc.items[i]!.effectivePrice).toBeLessThanOrEqual(
        desc.items[i - 1]!.effectivePrice
      );
    }
  });

  it("returns relevant search suggestions for query", () => {
    const res = getSearchSuggestions("sofa");
    expect(res.products.some((p) => p.title.toLowerCase().includes("sofa"))).toBe(
      true
    );
  });
});
