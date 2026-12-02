const { defineConfig } = require("@playwright/test");

const baseURL = process.env.API_BASE_URL;

if (!baseURL) {
  throw new Error("Set API_BASE_URL to the deployed UbiContainer API URL.");
}

module.exports = defineConfig({
  testDir: "./tests/api",
  reporter: [
    ["list"],
    ["junit", { outputFile: "test-results/junit/api-results.xml" }],
    ["html", { outputFolder: "test-results/api-html", open: "never" }],
  ],
  outputDir: "test-results/api-artifacts",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
});
