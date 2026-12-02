const { test, expect } = require("@playwright/test");

test("API health endpoint responds successfully", async ({ request }) => {
  const response = await request.get("/");

  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body).toHaveProperty("message");
});

test("container listing contains valid coordinates", async ({ request }) => {
  const response = await request.get("/containers");

  expect(response.status()).toBe(200);
  const containers = await response.json();
  expect(Array.isArray(containers)).toBe(true);

  for (const container of containers) {
    expect(container).toHaveProperty("id");
    expect(container).toHaveProperty("type");
    expect(container.latitude).toBeGreaterThanOrEqual(-90);
    expect(container.latitude).toBeLessThanOrEqual(90);
    expect(container.longitude).toBeGreaterThanOrEqual(-180);
    expect(container.longitude).toBeLessThanOrEqual(180);
  }
});
