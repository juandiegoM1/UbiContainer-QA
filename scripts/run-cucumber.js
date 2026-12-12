const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const jsonDir = path.join(root, "test-results", "cucumber");
const reportPath = path.join(root, "test-results", "cucumber-html");
const jsonFile = path.join(jsonDir, "cucumber-report.json");

async function main() {
  fs.rmSync(jsonFile, { force: true });
  fs.rmSync(reportPath, { recursive: true, force: true });
  fs.mkdirSync(jsonDir, { recursive: true });
  fs.mkdirSync(reportPath, { recursive: true });

  const cucumber = spawnSync(
    process.execPath,
    [
      path.join(root, "node_modules", "@cucumber", "cucumber", "bin", "cucumber.js"),
      "--config",
      "cucumber.js",
      "--tags",
      "@automated",
    ],
    { cwd: root, stdio: "inherit" }
  );

  if (cucumber.error) {
    throw cucumber.error;
  }

  if (fs.existsSync(jsonFile)) {
    const { generate } = await import("multiple-cucumber-html-reporter");
    await generate({
      jsonDir,
      reportPath,
      pageTitle: "UbiContainer · Reporte Cucumber",
      reportName: "Pruebas automatizadas UbiContainer",
      language: "es",
      displayDuration: true,
      metadata: {
        browser: { name: "Chromium" },
        device: "Jenkins / ejecución local",
        executionPlatform: "UbiContainer-QA",
        platform: {
          name: process.platform,
          version: process.version,
        },
      },
      customData: {
        title: "Ejecución",
        data: [
          { label: "Entorno web", value: process.env.WEB_BASE_URL || "no configurado" },
          { label: "API Supabase", value: process.env.API_BASE_URL || "no configurado" },
          { label: "Casos manuales", value: "No ejecutados por este pipeline" },
        ],
      },
    });
  }

  process.exitCode = cucumber.status ?? 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
