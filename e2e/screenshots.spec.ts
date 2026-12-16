import { test } from "@playwright/test";

const sizes = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

for (const size of sizes) {
  test(`screenshots ${size.name}`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1 });
    await page.goto("/");
    await page.waitForTimeout(900);
    await page.screenshot({ path: `shots/home-${size.name}.png` });

    await page.goto("/products");
    await page.waitForTimeout(700);
    await page.screenshot({ path: `shots/catalog-${size.name}.png` });

    await page.goto("/products/p_1");
    await page.waitForTimeout(500);
    await page.screenshot({ path: `shots/product-${size.name}.png` });

    await page.goto("/login");
    await page.waitForTimeout(1200);
    await page.getByRole("button", { name: /demo shopper/i }).click();
    await page.waitForURL(/\/admin/);
    await page.waitForTimeout(600);
    await page.screenshot({ path: `shots/admin-${size.name}.png` });
    await page.close();
  });
}
