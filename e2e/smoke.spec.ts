import { test, expect } from "@playwright/test";

test("redirects anonymous users to auth", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/auth$/);
  await expect(page.getByText(/welcome back/i)).toBeVisible();
});

test("shows not found page with recovery links", async ({ page }) => {
  await page.goto("/route-that-does-not-exist");
  await expect(page.getByText("404")).toBeVisible();
  await expect(page.getByRole("link", { name: /back to home/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /go to sign in/i })).toBeVisible();
});

