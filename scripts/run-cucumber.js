const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const jsonDir = path.join(root, "test-results", "cucumber");
const legacyHtmlReportPath = path.join(root, "test-results", "cucumber-html");
const jsonFile = path.join(jsonDir, "cucumber-report.json");

function main() {
  fs.rmSync(jsonFile, { force: true });
  fs.rmSync(legacyHtmlReportPath, { recursive: true, force: true });
  fs.mkdirSync(jsonDir, { recursive: true });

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

  process.exitCode = cucumber.status ?? 1;
}

try {
  main();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}
