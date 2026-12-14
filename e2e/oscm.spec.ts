import { expect, test } from "@playwright/test";

test.describe("OSCM classroom module", () => {
  test("navigates scenarios, updates simulations, and enters presentation mode", async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto("/oscm");
    await expect(page.getByRole("heading", { name: /Amul IntelliChain: Managing Supply Chain Disruptions/ })).toBeVisible();
    await expect(page.getByText("140 → 125")).toBeVisible();

    await page.getByRole("button", { name: "Next" }).click();
    await expect(page.getByRole("heading", { name: "Match resources to the work" })).toBeVisible();
    await page.getByRole("button", { name: "Revised Plan" }).click();
    await expect(page.getByText("98%", { exact: true })).toBeVisible();
    await expect(page.getByText("0 h", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Update Forecast" }).click();
    await expect(page.getByText("15", { exact: true }).first()).toBeVisible();

    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Temporarily Pause Replenishment" }).click();
    await expect(page.getByText("255", { exact: true })).toBeVisible();
    await expect(page.getByText("17 days", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Presentation Mode" }).click();
    await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeHidden();
    await page.getByRole("button", { name: "Exit Presentation" }).click();
    await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
  });

  test("keeps the module usable at 1280x720 and mobile widths, and reset restores defaults", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/oscm");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("heading", { name: "Three decisions, one supply chain" })).toBeVisible();
    await page.getByRole("button", { name: "Reset Demonstration" }).click();
    await expect(page.getByRole("heading", { name: /Amul IntelliChain: Managing Supply Chain Disruptions/ })).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole("button", { name: "Next" }).click();
    await expect(page.getByRole("heading", { name: "Match resources to the work" })).toBeVisible();
    const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, body: document.body.scrollWidth }));
    expect(dimensions.body).toBeLessThanOrEqual(dimensions.viewport);
  });
});
