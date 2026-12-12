const assert = require("node:assert/strict");
const { Given, When, Then } = require("@cucumber/cucumber");

Given("que el backend HTTP de UbiContainer está configurado", function () {
  this.backendBaseUrl = process.env.BACKEND_BASE_URL;
  assert.ok(this.backendBaseUrl, "Falta configurar BACKEND_BASE_URL.");
});

When("consulto el estado del backend", async function () {
  this.backendResponse = await fetch(new URL("/", this.backendBaseUrl));
  this.backendBody = await this.backendResponse.json();
});

When("consulto la colección de contenedores del backend", async function () {
  this.backendResponse = await fetch(
    new URL("/containers", this.backendBaseUrl)
  );
  this.backendBody = await this.backendResponse.json();
});

When(
  "intento crear un contenedor en el backend sin autenticarme",
  async function () {
    this.backendResponse = await fetch(
      new URL("/containers", this.backendBaseUrl),
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          type: "superficial",
          latitude: -17.3895,
          longitude: -66.1568,
        }),
      }
    );
  }
);

When(
  "consulto una ruta protegida del backend sin credenciales",
  async function () {
    this.backendResponse = await fetch(
      new URL("/perfil", this.backendBaseUrl)
    );
  }
);

When(
  "consulto una ruta protegida del backend con un token inválido",
  async function () {
    this.backendResponse = await fetch(
      new URL("/perfil", this.backendBaseUrl),
      { headers: { authorization: "Bearer token-invalido-qa" } }
    );
  }
);

When(
  "intento crear un reporte de contenedor en el backend sin autenticarme",
  async function () {
    this.backendResponse = await fetch(new URL("/report", this.backendBaseUrl), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        latitude: -17.3895,
        longitude: -66.1568,
        description: "Reporte QA sin autenticación",
      }),
    });
  }
);

When(
  "intento crear un reporte de vertedero en el backend sin autenticarme",
  async function () {
    const formData = new FormData();
    formData.set("latitude", "-17.3895");
    formData.set("longitude", "-66.1568");
    formData.set("description", "Reporte QA sin autenticación");
    formData.set(
      "photo",
      new Blob([Buffer.from([0xff, 0xd8, 0xff])], { type: "image/jpeg" }),
      "qa-test.jpg"
    );

    this.backendResponse = await fetch(
      new URL("/dump-reports", this.backendBaseUrl),
      { method: "POST", body: formData }
    );
  }
);

When(
  "intento registrar un usuario en el backend con estos datos:",
  async function (dataTable) {
    const [user] = dataTable.hashes();
    this.backendResponse = await fetch(
      new URL("/register", this.backendBaseUrl),
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(user),
      }
    );
  }
);

Then("el backend responde HTTP {int}", function (statusCode) {
  assert.equal(this.backendResponse.status, statusCode);
});

Then("la respuesta del backend declara contenido JSON", function () {
  assert.match(
    this.backendResponse.headers.get("content-type") ?? "",
    /application\/json/i
  );
});

Then(
  "la respuesta JSON del backend contiene un mensaje no vacío",
  function () {
    assert.equal(typeof this.backendBody.message, "string");
    assert.ok(this.backendBody.message.trim().length > 0);
  }
);

Then("la respuesta de contenedores es una lista JSON", function () {
  assert.ok(Array.isArray(this.backendBody));
});

Then(
  "cada contenedor incluye los campos {string}, {string}, {string}, {string}",
  function (firstField, secondField, thirdField, fourthField) {
    const fields = [firstField, secondField, thirdField, fourthField];
    for (const container of this.backendBody) {
      for (const field of fields) {
        assert.ok(
          Object.hasOwn(container, field),
          `Falta el campo ${field} en el contenedor.`
        );
      }
    }
  }
);

Then(
  "cada contenedor tiene latitud y longitud dentro de los límites geográficos",
  function () {
    for (const container of this.backendBody) {
      assert.ok(Number.isFinite(container.latitude));
      assert.ok(container.latitude >= -90 && container.latitude <= 90);
      assert.ok(Number.isFinite(container.longitude));
      assert.ok(container.longitude >= -180 && container.longitude <= 180);
    }
  }
);

Then("todos los contenedores tienen un tipo permitido", function () {
  const allowedTypes = new Set(["verde", "naranja", "soterrado"]);
  for (const container of this.backendBody) {
    assert.ok(
      allowedTypes.has(container.type),
      `Tipo de contenedor no permitido: ${container.type}`
    );
  }
});
