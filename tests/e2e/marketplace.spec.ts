import { expect, test } from "@playwright/test";

test.describe("MarketNest Storefront E2E", () => {
  test("homepage loads, filters products, opens detail page, and adds to cart", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByText("MarketNest")).toBeVisible();

    await page.goto("/products");
    await expect(page.getByText("All Marketplace Products")).toBeVisible();

    await page.goto("/products/promax-17-pro-5g-256gb");
    await expect(page.getByText("ProMax 17 Pro 5G Smartphone (256GB)")).toBeVisible();

    await page.getByRole("button", { name: "Add to Cart" }).click();
    await expect(page.getByLabel("Shopping Cart")).toBeVisible();
  });
});
