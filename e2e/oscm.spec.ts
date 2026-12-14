import { expect, test } from "@playwright/test";

test.describe("OSCM simulator", () => {
  test("updates the three demonstrations and dynamic results together", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto("/oscm");
    await expect(
      page.getByRole("link", { name: "OSCM Simulator" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: "Amul’s 2020 Supply Chain Disruption",
      }),
    ).toBeVisible();
    await expect(page.getByText("+15%", { exact: true })).toBeVisible();
    await expect(page.getByText("−85%", { exact: true })).toBeVisible();
    await expect(page.getByText("140 → 125", { exact: true })).toBeVisible();

    const capacityRow = page.getByRole("row", { name: /Capacity utilization/ });
    const unmetRow = page.getByRole("row", { name: /Unmet workload/ });
    const forecastRow = page.getByRole("row", { name: /Forecast error/ });
    const inventoryRow = page.getByRole("row", { name: /Closing inventory/ });
    const fulfilmentRow = page.getByRole("row", { name: /Demand fulfilment/ });
    await expect(capacityRow).toContainText("83%");
    await expect(unmetRow).toContainText("150 hours");
    await expect(forecastRow).toContainText("84 units");
    await expect(inventoryRow).toContainText("555 units");
    await expect(fulfilmentRow).toContainText("100%");

    await page
      .getByRole("slider", {
        name: "Resource-hours transferred from ice cream to butter",
      })
      .press("End");
    await expect(capacityRow).toContainText("98%");
    await expect(unmetRow).toContainText("0 hours");

    await page.getByRole("button", { name: "Update Forecast" }).click();
    await expect(page.getByText("Forecast Updated")).toBeVisible();
    await expect(forecastRow).toContainText("1 unit");

    await page
      .getByRole("slider", { name: "Daily replenishment in units" })
      .press("Home");
    await expect(inventoryRow).toContainText("255 units");
    await expect(fulfilmentRow).toContainText("100%");

    await page.getByRole("button", { name: "Reset Simulation" }).click();
    await expect(capacityRow).toContainText("83%");
    await expect(forecastRow).toContainText("84 units");
    await expect(inventoryRow).toContainText("555 units");

    await page.getByRole("button", { name: "Apply Revised Strategy" }).click();
    await expect(capacityRow).toContainText("98%");
    await expect(forecastRow).toContainText("1 unit");
    await expect(inventoryRow).toContainText("255 units");

    await page.getByRole("button", { name: "Focus mode" }).click();
    await expect(
      page.getByRole("navigation", { name: "Main navigation" }),
    ).toBeHidden();
    await page.getByRole("button", { name: "Exit focus mode" }).click();
    await expect(
      page.getByRole("navigation", { name: "Main navigation" }),
    ).toBeVisible();
  });

  test("fits desktop and mobile widths without page-level horizontal overflow", async ({
    page,
  }) => {
    for (const viewport of [
      { width: 1280, height: 720 },
      { width: 1920, height: 1080 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/oscm");
      const widths = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        page: document.documentElement.scrollWidth,
        font: getComputedStyle(document.body).fontFamily,
        background: getComputedStyle(document.body).backgroundColor,
      }));
      expect(widths.page).toBeLessThanOrEqual(widths.viewport);
      expect(widths.font).not.toBe("Times");
      expect(widths.background).not.toBe("rgba(0, 0, 0, 0)");
      await expect(
        page.getByRole("heading", { name: "Capacity Planning" }),
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "Demand Forecasting" }),
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "Inventory Management" }),
      ).toBeVisible();
    }
  });
});
