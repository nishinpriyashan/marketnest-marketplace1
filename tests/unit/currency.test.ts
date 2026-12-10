import { describe, expect, it } from "vitest";
import { calculateEffectivePrice, formatCurrency } from "@/lib/utilities/currency";

describe("currency utilities", () => {
  it("formats LKR amounts with Rs. prefix and two decimal places", () => {
    expect(formatCurrency(12500)).toBe("Rs. 12,500.00");
    expect(formatCurrency(0)).toBe("Rs. 0.00");
  });

  it("calculates percentage and fixed discounts safely", () => {
    expect(calculateEffectivePrice(1000, "percentage", 20)).toBe(800);
    expect(calculateEffectivePrice(1000, "fixed", 250)).toBe(750);
    expect(calculateEffectivePrice(1000, "fixed", 1500)).toBe(0);
    expect(calculateEffectivePrice(1000, "none", 50)).toBe(1000);
  });
});
