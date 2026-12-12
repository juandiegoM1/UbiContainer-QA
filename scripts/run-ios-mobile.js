const assert = require("node:assert/strict");
const { spawn, execFileSync } = require("node:child_process");
const fs = require("node:fs/promises");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const mobileAppDir = path.resolve(root, process.env.MOBILE_APP_DIR || "mobile-app");
const appPath = path.join(
  mobileAppDir,
  "build",
  "ios",
  "iphonesimulator",
  "Runner.app"
);
const reportDir = path.join(root, "test-results", "mobile-ios");
const simulatorName = process.env.IOS_SIMULATOR_DEVICE || "iPhone 18 Pro";
const port = Number(process.env.APPIUM_PORT || 4723);
const screenshotFiles = [];
let appiumProcess;
let appiumStartError;
let sessionId;
let testError;

const delay = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

async function webdriverRequest(method, requestPath, body, timeout = 60_000) {
  const response = await fetch(`http://127.0.0.1:${port}${requestPath}`, {
    method,
    headers: body === undefined ? {} : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(timeout),
  });
  const responseText = await response.text();
  let payload;

  if (responseText) {
    try {
      payload = JSON.parse(responseText);
    } catch (error) {
      throw new Error("Appium devolvió una respuesta que no es JSON.", {
        cause: error,
      });
    }
  }

  if (!response.ok) {
    throw new Error(
      `Comando WebDriver ${method} ${requestPath} falló ` +
        `(${response.status}): ${responseText.slice(0, 1000)}`
    );
  }

  if (payload?.value?.error) {
    throw new Error(
      `Comando WebDriver ${method} ${requestPath} falló: ` +
        `${payload.value.error}: ${payload.value.message || "sin detalle"}`
    );
  }

  return payload;
}

function verifySimulator() {
  const simulatorList = execFileSync(
    "xcrun",
    ["simctl", "list", "devices", "available", "--json"],
    { encoding: "utf8" }
  );
  const devices = Object.values(JSON.parse(simulatorList).devices).flat();
  const availableDevices = devices.filter(
    (device) => device.name === simulatorName && device.isAvailable
  );
  const simulatorUdid = process.env.IOS_SIMULATOR_UDID;

  if (simulatorUdid) {
    assert.ok(
      availableDevices.some((device) => device.udid === simulatorUdid),
      `El simulador ${simulatorName} (${simulatorUdid}) no está disponible en Xcode.`
    );
    return simulatorUdid;
  }

  assert.equal(
    availableDevices.length,
    1,
    `Se esperaba un simulador disponible llamado "${simulatorName}". ` +
      "Configura IOS_SIMULATOR_DEVICE y, si hay más de uno, IOS_SIMULATOR_UDID."
  );
  return availableDevices[0].udid;
}

async function waitForAppium() {
  const deadline = Date.now() + 60_000;
  let lastConnectionError;

  while (Date.now() < deadline) {
    if (appiumStartError) {
      throw new Error("No se pudo iniciar Appium.", { cause: appiumStartError });
    }
    if (appiumProcess.exitCode !== null || appiumProcess.signalCode !== null) {
      throw new Error(
        `Appium terminó antes de quedar listo (código ${appiumProcess.exitCode}, ` +
          `señal ${appiumProcess.signalCode}).`
      );
    }

    try {
      const response = await fetch(`http://127.0.0.1:${port}/status`);
      if (response.ok && (await response.json()).value?.ready === true) {
        return;
      }
    } catch (error) {
      lastConnectionError = error;
    }

    await delay(500);
  }

  throw new Error("Appium no quedó listo dentro de 60 segundos.", {
    cause: lastConnectionError,
  });
}

async function waitForLoginScreen() {
  const deadline = Date.now() + 60_000;
  let lastPageSource = "";
  let lastCommandError;

  while (Date.now() < deadline) {
    try {
      const response = await webdriverRequest(
        "GET",
        `/session/${sessionId}/source`
      );
      lastPageSource = response?.value;
      assert.equal(typeof lastPageSource, "string");
      if (lastPageSource.includes("Bienvenido de nuevo")) {
        return;
      }
    } catch (error) {
      lastCommandError = error;
    }

    await delay(1_000);
  }

  throw new Error(
    'No apareció el encabezado "Bienvenido de nuevo" en la pantalla de acceso.',
    { cause: lastCommandError }
  );
}

async function captureScreenshot(filename) {
  const response = await webdriverRequest(
    "GET",
    `/session/${sessionId}/screenshot`
  );
  const base64Image = response?.value?.replace(/^data:image\/png;base64,/, "");
  assert.equal(typeof base64Image, "string", "Appium no devolvió una captura.");
  const image = Buffer.from(base64Image, "base64");
  assert.ok(image.length > 8, "Appium devolvió una captura vacía.");
  assert.equal(
    image.subarray(0, 8).toString("hex"),
    "89504e470d0a1a0a",
    "La captura de Appium no tiene formato PNG."
  );
  await fs.writeFile(path.join(reportDir, filename), image);
  screenshotFiles.push(filename);
}

async function stopAppium() {
  if (
    !appiumProcess ||
    appiumProcess.exitCode !== null ||
    appiumProcess.signalCode !== null
  ) {
    return;
  }

  const exited = new Promise((resolve) => {
    appiumProcess.once("exit", resolve);
  });
  const forceStop = setTimeout(() => appiumProcess.kill("SIGKILL"), 10_000);
  appiumProcess.kill("SIGTERM");
  await Promise.race([exited, delay(12_000)]);
  clearTimeout(forceStop);
}

async function writeReport() {
  const passed = !testError;
  const screenshotMarkup = screenshotFiles
    .map(
      (filename) =>
        `<figure><img src="${filename}" alt="Captura del simulador iOS">` +
        `<figcaption>${filename}</figcaption></figure>`
    )
    .join("\n");
  const errorMarkup = testError
    ? `<pre>${escapeHtml(testError.stack || testError.message)}</pre>`
    : "";
  const html = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Prueba móvil iOS - UbiContainer</title>
    <style>
      body { font: 16px system-ui, sans-serif; margin: 2rem auto; max-width: 960px; padding: 0 1rem; }
      .status { font-weight: 700; color: ${passed ? "#176b3a" : "#b42318"}; }
      img { display: block; max-width: min(100%, 430px); border: 1px solid #ccc; }
      pre { white-space: pre-wrap; overflow-wrap: anywhere; }
    </style>
  </head>
  <body>
    <h1>UbiContainer · prueba móvil iOS</h1>
    <p class="status">${passed ? "APROBADA" : "FALLIDA"}</p>
    <p>Simulador: ${escapeHtml(simulatorName)}</p>
    <p>Comprobación: la pantalla de acceso muestra “Bienvenido de nuevo”.</p>
    <p>Fecha: ${new Date().toISOString()}</p>
    ${errorMarkup}
    ${screenshotMarkup}
  </body>
</html>`;
  await fs.writeFile(path.join(reportDir, "index.html"), html);
}

async function main() {
  await fs.mkdir(reportDir, { recursive: true });

  try {
    assert.ok(
      Number.isInteger(port) && port > 0 && port < 65_536,
      `APPIUM_PORT debe ser un puerto válido; se recibió "${process.env.APPIUM_PORT}".`
    );
    const simulatorUdid = verifySimulator();
    await fs.access(appPath);

    appiumProcess = spawn(
      path.join(root, "node_modules", ".bin", "appium"),
      ["--address", "127.0.0.1", "--port", String(port)],
      { cwd: root, stdio: "inherit" }
    );
    appiumProcess.on("error", (error) => {
      appiumStartError = error;
    });
    await waitForAppium();

    const newSession = await webdriverRequest(
      "POST",
      "/session",
      {
        capabilities: {
          alwaysMatch: {
            platformName: "iOS",
            "appium:automationName": "XCUITest",
            "appium:deviceName": simulatorName,
            "appium:udid": simulatorUdid,
            "appium:app": appPath,
            "appium:autoAcceptAlerts": true,
            "appium:newCommandTimeout": 120,
            "appium:wdaLaunchTimeout": 120_000,
          },
          firstMatch: [{}],
        },
      },
      180_000
    );
    sessionId = newSession?.value?.sessionId || newSession?.sessionId;
    assert.ok(sessionId, "Appium no devolvió el identificador de sesión.");

    await waitForLoginScreen();
    await captureScreenshot("ios-login-screen.png");
  } catch (error) {
    testError = error;
    if (sessionId) {
      try {
        await captureScreenshot("ios-failure.png");
      } catch (screenshotError) {
        console.error("No se pudo guardar la captura de fallo:", screenshotError);
      }
    }
  } finally {
    if (sessionId) {
      try {
        await webdriverRequest("DELETE", `/session/${sessionId}`);
        sessionId = null;
      } catch (error) {
        testError ||= error;
        console.error("No se pudo cerrar la sesión Appium:", error);
      }
    }

    try {
      await stopAppium();
    } catch (error) {
      testError ||= error;
      console.error("No se pudo detener Appium:", error);
    }

    await writeReport();
  }

  if (testError) {
    console.error(testError);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
