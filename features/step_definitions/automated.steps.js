const assert = require("node:assert/strict");
const { Given, When, Then } = require("@cucumber/cucumber");

Given(
  "que están configuradas la URL y la clave publicable del proyecto Supabase",
  function () {
    this.apiBaseUrl = process.env.API_BASE_URL;
    this.publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
    assert.ok(this.apiBaseUrl, "Falta configurar API_BASE_URL.");
    assert.ok(
      this.publishableKey,
      "Falta configurar SUPABASE_PUBLISHABLE_KEY."
    );
  }
);

When("consulto la lista de contenedores", async function () {
  const url = new URL("/rest/v1/contenedores", this.apiBaseUrl);
  url.search = new URLSearchParams({
    select: "id,latitude,longitude,tipo",
    limit: "10",
  });

  this.apiResponse = await fetch(url, {
    headers: {
      apikey: this.publishableKey,
      accept: "application/json",
    },
  });
  this.containers = await this.apiResponse.json();
});

When("consulto mensajes sin iniciar sesión", async function () {
  const url = new URL("/rest/v1/report_messages", this.apiBaseUrl);
  url.search = new URLSearchParams({ select: "id", limit: "1" });

  this.apiResponse = await fetch(url, {
    headers: {
      apikey: this.publishableKey,
      accept: "application/json",
    },
  });
});

Then("la API responde correctamente", function () {
  assert.equal(this.apiResponse.status, 200);
  assert.ok(Array.isArray(this.containers));
});

Then(
  "cada elemento contiene identificador, tipo y coordenadas dentro de rango",
  function () {
    for (const container of this.containers) {
      assert.ok(container.id !== undefined && container.id !== null);
      assert.ok(typeof container.tipo === "string" && container.tipo.length > 0);
      assert.ok(Number.isFinite(container.latitude));
      assert.ok(container.latitude >= -90 && container.latitude <= 90);
      assert.ok(Number.isFinite(container.longitude));
      assert.ok(container.longitude >= -180 && container.longitude <= 180);
    }
  }
);

Then("Supabase deniega el acceso anónimo a los mensajes", function () {
  assert.ok(
    [401, 403].includes(this.apiResponse.status),
    `Se esperaba 401/403 pero se recibió ${this.apiResponse.status}.`
  );
});

Given("que el dashboard web está disponible", function () {
  this.webBaseUrl = process.env.WEB_BASE_URL;
  assert.ok(this.webBaseUrl, "Falta configurar WEB_BASE_URL.");
});

When("abro la pantalla de inicio de sesión", async function () {
  this.pageResponse = await this.page.goto(this.webBaseUrl, {
    waitUntil: "domcontentloaded",
  });
});

Then("se muestra el formulario de acceso", async function () {
  assert.equal(this.pageResponse.status(), 200);
  await this.page.locator('input[type="email"]').waitFor({ state: "visible" });
  await this.page
    .getByRole("button", { name: /iniciar sesi[oó]n/i })
    .waitFor({ state: "visible" });
});

When("intento continuar sin escribir un correo", async function () {
  await this.page.getByRole("button", { name: /iniciar sesi[oó]n/i }).click();
});

Then("el campo de correo indica que es obligatorio", async function () {
  const emailInput = this.page.locator('input[type="email"]');
  const valueMissing = await emailInput.evaluate(
    (input) => input.validity.valueMissing
  );
  assert.equal(valueMissing, true);
});
