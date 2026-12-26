import { test, expect } from "@playwright/test";

test.beforeAll(async () => {
  // Start a fresh rate-limit window after the other browser journeys.
  test.setTimeout(65_000);
  await new Promise((resolve) =>
    setTimeout(resolve, 61_000 - (Date.now() % 60_000)),
  );
});

test("pagination keeps the last repeated filter", async ({ page }) => {
  await page.goto("/?setup=local&setup=remote");
  const setup = page.getByLabel("Setup", { exact: true });
  await expect(setup).toHaveValue("remote");
  await expect(page.getByText("15 results", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Next", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(5);
  await expect(setup).toHaveValue("remote");
  await page.getByRole("link", { name: "Previous" }).click();
  await expect(page.getByRole("article")).toHaveCount(10);
  await expect(setup).toHaveValue("remote");
});

test("out-of-range pages link to the last matching page", async ({ page }) => {
  await page.goto("/?page=4");
  await expect(page.getByText("Page 4 is out of range")).toBeVisible();
  await expect(page.getByText("No suitable matches")).toHaveCount(0);
  await page.getByRole("link", { name: "Go to page 3" }).click();
  await expect(page).toHaveURL(/page=3/);
  await expect(page.getByRole("article")).toHaveCount(10);

  await page.goto("/?setup=remote&page=4");
  await page.getByRole("link", { name: "Go to page 2" }).click();
  await expect(page.getByRole("article")).toHaveCount(5);
  await expect(page.getByLabel("Setup", { exact: true })).toHaveValue("remote");
  await page.goto("/?q=quantum+gardening&page=4");
  await expect(page.getByText("No suitable matches")).toBeVisible();
});
