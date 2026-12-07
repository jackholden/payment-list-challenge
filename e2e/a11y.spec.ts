import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";

test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("row").nth(1)).toBeVisible();
});

test("payments page has no accessibility violations when loaded", async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
});

test("error state has no accessibility violations", async ({ page }) => {
    await page.getByRole("searchbox", { name: "Search payments" }).fill("pay_404");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page.getByRole("alert")).toBeVisible();

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
});
