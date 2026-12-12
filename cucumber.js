module.exports = {
  default: {
    paths: ["features/**/*.feature"],
    require: [
      "features/support/**/*.js",
      "features/step_definitions/**/*.js",
    ],
    format: [
      "progress",
      "json:test-results/cucumber/cucumber-report.json",
    ],
    tags: "@automated",
    publishQuiet: true,
  },
};
