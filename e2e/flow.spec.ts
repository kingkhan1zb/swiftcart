import { expect, test } from "@playwright/test";

test("browse → add to cart → checkout → order in admin", async ({ page }) => {
  await page.goto("/login");
  await page.waitForTimeout(1200);
  await page.getByRole("button", { name: /demo shopper/i }).click();
  await page.waitForURL(/\/admin/);
  await page.goto("/products");
  await page.waitForTimeout(800);

  await page.getByRole("link", { name: "Aurora Linen Shirt" }).first().click();
  await page.waitForURL(/\/products\/p_/);
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.goto("/cart");
  await page.getByLabel("Coupon code").fill("SAVE10");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByText("SAVE10").first()).toBeVisible();

  await page.getByRole("link", { name: "Checkout" }).click();
  await page.getByLabel("Email").fill("buyer@example.com");
  await page.getByLabel("Full name").fill("Buyer One");
  await page.getByLabel("Address").fill("12 Market Street");
  await page.getByLabel("City").fill("Austin");
  await page.getByLabel("Country").fill("United States");
  await page.getByRole("button", { name: /Pay now/ }).click();
  await expect(page.getByText("Order confirmed")).toBeVisible({ timeout: 10_000 });

  await page.goto("/admin");
  await page.getByRole("button", { name: "Orders" }).click();
  await expect(page.getByText("buyer@example.com").first()).toBeVisible();
});
