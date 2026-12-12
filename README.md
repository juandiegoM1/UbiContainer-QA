# UbiContainer QA automation

Independent QA cases and black-box automation for UbiContainer. This repository
does not include or import the application's source code. Automated Cucumber
steps interact with the public web interface and read-only Supabase REST API.

## Scope

- Gherkin cases for the manually executed mobile report flow (BB-01–BB-07).
- Cucumber automation for read-only Supabase REST and web login smoke checks.
- Chromium screenshots attached to failed web scenarios.
- A Cucumber HTML report archived by Jenkins.

The current tests do not create or update records. Run them against an approved
QA/staging environment, not production.

The mobile scenarios BB-01–BB-07 are documented in
`features/manual/mobile-report-lifecycle.feature`. They remain manual and are
excluded from unattended Jenkins execution; Jenkins must not mark them passed
without a human running them. BB-05–BB-07 modify data and are not automated.

## Requirements

- Node.js 22 or newer.
- Network access from the test runner to the target web and API URLs.
- Playwright Chromium dependencies on the Jenkins agent.

## Run locally

Install dependencies and browser once:

```bash
npm ci
npx playwright install chromium
```

Set the environment variables for the QA/staging environment. For local web testing, the dashboard must already be running at `WEB_BASE_URL`.

```bash
export WEB_BASE_URL="http://127.0.0.1:3001"
export API_BASE_URL="https://your-project.supabase.co"
export SUPABASE_PUBLISHABLE_KEY="sb_publishable_..."
npm test
```

`npm test` runs only Cucumber scenarios tagged `@automated` and creates:

- `test-results/cucumber-html/index.html`
- `test-results/cucumber/cucumber-report.json`

The existing Playwright Test runner checks remain separately available with
`npm run test:api` and `npm run test:web`. Do not commit `.env`, passwords,
tokens, or production data.

## Jenkins

Create a Pipeline job pointing at this repository and select `Jenkinsfile`.
Set `WEB_BASE_URL` and `API_BASE_URL` as job/environment variables. Add the
Supabase publishable key as a Jenkins Secret Text credential with ID
`supabase-publishable-key`; the pipeline injects it only while running.
Never use a `service_role` key or commit credentials to this repository. The
pipeline archives the Cucumber HTML/JSON report and test artifacts under
`test-results/`. BB-01–BB-07 are Gherkin cases in this repository; their
manually executed outcomes and the white-/gray-box summary remain in
`reports/informe-pruebas.html`.

The Jenkins agent needs Node.js 22+ and the system libraries required by
Playwright Chromium. On this local Mac, the pipeline prepends
`$HOME/.nodejs/bin` to `PATH`, where Node.js and npm are installed. Adjust this
path if the Jenkins agent uses a different Node.js installation.
Install the Jenkins HTML Publisher plugin to expose the Cucumber and
consolidated HTML reports as links on each build; the pipeline also archives
the files for download.

## Adding tests

Add automated Gherkin scenarios under `features/black/` or `features/gray/`
and step definitions under `features/step_definitions/`. Add human-run mobile
cases under `features/manual/` with the `@manual` tag. Do not import application
modules, access the database directly, or intercept app requests when
validating the deployed environment.
