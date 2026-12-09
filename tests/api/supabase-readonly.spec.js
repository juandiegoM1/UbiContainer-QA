const { test, expect } = require("@playwright/test");

const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;

if (!publishableKey) {
  throw new Error(
    "Set SUPABASE_PUBLISHABLE_KEY to the Supabase publishable key."
  );
}

test("Supabase container listing returns valid coordinates", async ({
  request,
}) => {
  const response = await request.get("/rest/v1/contenedores", {
    params: {
      select: "id,latitude,longitude,tipo",
      limit: "10",
    },
    headers: {
      apikey: publishableKey,
    },
  });

  expect(response.status()).toBe(200);
  const containers = await response.json();
  expect(Array.isArray(containers)).toBe(true);

  for (const container of containers) {
    expect(container).toHaveProperty("id");
    expect(container).toHaveProperty("tipo");
    expect(container.latitude).toBeGreaterThanOrEqual(-90);
    expect(container.latitude).toBeLessThanOrEqual(90);
    expect(container.longitude).toBeGreaterThanOrEqual(-180);
    expect(container.longitude).toBeLessThanOrEqual(180);
  }
});
