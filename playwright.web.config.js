const { defineConfig } = require("@playwright/test");

const baseURL = process.env.WEB_BASE_URL;

if (!baseURL) {
  throw new Error("Set WEB_BASE_URL to the deployed UbiContainer web URL.");
}

module.exports = defineConfig({
  testDir: "./tests/web",
  reporter: [
    ["list"],
    ["junit", { outputFile: "test-results/junit/web-results.xml" }],
    ["html", { outputFolder: "test-results/web-html", open: "never" }],
  ],
  outputDir: "test-results/web-artifacts",
  use: {
    baseURL,
    browserName: "chromium",
    headless: true,
    trace: "retain-on-failure",
  },
});
