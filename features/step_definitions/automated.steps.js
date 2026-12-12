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
  return this.page.goto(this.webBaseUrl, {
    waitUntil: "networkidle",
  });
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

When(
  "intento continuar con un correo válido y sin contraseña",
  async function () {
    await this.page.locator("#login-email").fill("qa@example.test");
    await this.page
      .getByRole("button", { name: /iniciar sesi[oó]n/i })
      .click();
  }
);

Then("el campo de contraseña indica que es obligatorio", async function () {
  const passwordInput = this.page.locator("#login-password");
  assert.equal(
    await passwordInput.evaluate((input) => input.validity.valueMissing),
    true
  );
});

When(
  "ingreso un correo inválido e intento iniciar sesión",
  async function () {
    await this.page.locator("#login-email").fill("correo-invalido");
    await this.page.locator("#login-password").fill("ClaveDePrueba123");
    await this.page
      .getByRole("button", { name: /iniciar sesi[oó]n/i })
      .click();
  }
);

Then(
  "el navegador bloquea el envío por formato de correo",
  async function () {
    const emailInput = this.page.locator("#login-email");
    assert.equal(
      await emailInput.evaluate((input) => input.validity.typeMismatch),
      true
    );
    assert.equal(new URL(this.page.url()).pathname, "/");
  }
);

Then(
  "el valor de contraseña no se muestra en pantalla",
  async function () {
    assert.equal(
      await this.page.locator("#login-password").getAttribute("type"),
      "password"
    );
  }
);

When(
  "solicito recuperar la contraseña sin indicar correo",
  async function () {
    await this.page
      .getByRole("button", { name: /olvidaste tu contraseña/i })
      .click();
  }
);

Then(
  "se solicita el correo y se muestra el error de recuperación",
  async function () {
    await this.page
      .getByRole("alert")
      .getByText("Escribe tu correo para enviarte un enlace de recuperación.")
      .waitFor({ state: "visible" });
  }
);

Given(
  "que abro la recuperación mediante el parámetro de consulta",
  async function () {
    this.page = await this.browser.newPage();
    await this.page.goto(
      new URL("/?type=recovery", this.webBaseUrl).toString(),
      { waitUntil: "networkidle" }
    );
  }
);

Given(
  "que abro la recuperación mediante el fragmento de URL",
  async function () {
    this.page = await this.browser.newPage();
    await this.page.goto(
      new URL("/#type=recovery", this.webBaseUrl).toString(),
      { waitUntil: "networkidle" }
    );
  }
);

Then(
  "se muestra el formulario de cambio de contraseña",
  async function () {
    await this.page.getByLabel("Nueva contraseña").waitFor({ state: "visible" });
    await this.page
      .getByLabel("Confirmar contraseña")
      .waitFor({ state: "visible" });
    await this.page
      .getByRole("button", { name: "Guardar contraseña" })
      .waitFor({ state: "visible" });
  }
);

When(
  "envío una contraseña nueva de menos de seis caracteres",
  async function () {
    await this.page.getByLabel("Nueva contraseña").fill("12345");
    await this.page.getByLabel("Confirmar contraseña").fill("12345");
    await this.page
      .getByRole("button", { name: "Guardar contraseña" })
      .click();
  }
);

Then(
  "el navegador bloquea el envío por longitud mínima de contraseña",
  async function () {
    const newPassword = this.page.getByLabel("Nueva contraseña");
    assert.equal(
      await newPassword.evaluate((input) => input.validity.tooShort),
      true
    );
    assert.equal(await newPassword.inputValue(), "12345");
  }
);

When(
  "envío dos contraseñas nuevas diferentes",
  async function () {
    await this.page.getByLabel("Nueva contraseña").fill("ClaveNueva123");
    await this.page.getByLabel("Confirmar contraseña").fill("OtraClave456");
    await this.page
      .getByRole("button", { name: "Guardar contraseña" })
      .click();
  }
);

Then("se indica que las contraseñas no coinciden", async function () {
  await this.page
    .getByRole("alert")
    .getByText("Las contraseñas no coinciden.")
    .waitFor({ state: "visible" });
});

When(
  "intento abrir la ruta protegida {string} sin sesión",
  async function (route) {
    await this.page.goto(new URL(route, this.webBaseUrl).toString());
    await this.page.waitForURL((url) => url.pathname === "/");
  }
);

Then("el dashboard redirige al formulario de acceso", async function () {
  assert.equal(new URL(this.page.url()).pathname, "/");
  await this.page
    .getByRole("button", { name: /iniciar sesi[oó]n/i })
    .waitFor({ state: "visible" });
});

Then(
  "cada contenedor tiene un tipo reconocido por el dashboard",
  function () {
    const allowedTypes = new Set(["verde", "naranja", "soterrado"]);
    for (const container of this.containers) {
      assert.ok(
        allowedTypes.has(container.tipo),
        `Tipo de contenedor no permitido: ${container.tipo}`
      );
    }
  }
);
