const { test, expect } = require("@playwright/test");

test("login page loads and requires an email before submission", async ({
  page,
}) => {
  const response = await page.goto("/");

  expect(response).not.toBeNull();
  expect(response.status()).toBe(200);
  await expect(page.locator('input[type="email"]')).toBeVisible();

  const loginButton = page.getByRole("button", { name: /iniciar sesi[oó]n/i });
  await expect(loginButton).toBeVisible();
  await loginButton.click();

  expect(
    await page.locator('input[type="email"]').evaluate((input) => {
      return input.validity.valueMissing;
    })
  ).toBe(true);
});
