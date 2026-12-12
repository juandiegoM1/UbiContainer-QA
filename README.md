# UbiContainer QA automation

Independent QA cases and black-box automation for UbiContainer. This repository
does not include or import the application's source code. Automated Cucumber
steps interact with the public web dashboard, FastAPI backend, and read-only
Supabase REST API. The Jenkins pipeline is focused on dashboard and API testing;
it does not build or launch the mobile app.

## Scope

- 30 manual mobile scenario instances: eight report-lifecycle cases (BB-01 to
  BB-08, with BB-08 proposed) and 22 additional app scenarios.
- 16 automated Cucumber scenarios: 13 FastAPI checks, two read-only Supabase
  checks, and one web login smoke check.
- Chromium screenshots attached to failed web scenarios.
- Cucumber reports and artifacts archived by Jenkins.

Automated tests do not create or update records. Manual scenarios tagged
`@qa-data` may change test data; run those only with dedicated accounts in an
isolated QA environment, never production.

The mobile cases are documented in `features/manual/` and remain excluded from
unattended Jenkins execution; Jenkins must not mark them passed without a human
running them. BB-05–BB-07 and selected additional scenarios modify QA test data
and are not automated.

## Requirements

- Node.js 22 or newer.
- Chromium dependencies on the Jenkins agent.
- Network access from the test runner to the target web and API URLs.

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
export BACKEND_BASE_URL="http://127.0.0.1:8000"
export SUPABASE_PUBLISHABLE_KEY="sb_publishable_..."
npm test
```

`npm test` runs only Cucumber scenarios tagged `@automated` and creates:

- `test-results/cucumber-html/index.html`
- `test-results/cucumber/cucumber-report.json`

The existing Playwright Test runner checks remain separately available with
`npm run test:api` and `npm run test:web`. Do not commit `.env`, passwords,
tokens, or production data.

The backend scenarios verify the configured FastAPI service without creating
records: protected writes are attempted without credentials and must return
401, while invalid registration payloads must be rejected with 422. Set
`BACKEND_BASE_URL` to the QA backend, for example `http://127.0.0.1:8000`.

## Jenkins

Create a Pipeline job pointing at this repository and select `Jenkinsfile`.
The pipeline uses local defaults for `WEB_BASE_URL`, `API_BASE_URL`, and
`BACKEND_BASE_URL`; update those values in `Jenkinsfile` when using a different
QA environment. Add the
Supabase publishable key as a Jenkins Secret Text credential with ID
`supabase-publishable-key`; the pipeline injects it only while running.
Never use a `service_role` key or commit credentials to this repository. The
pipeline archives the Cucumber HTML/JSON report and test artifacts under
`test-results/`. BB-01–BB-07 are Gherkin cases in this repository; their
manually executed outcomes and the white-/gray-box summary remain in
`reports/informe-pruebas.html`.

The Jenkins agent needs Node.js 24 or newer and access to the dashboard and API
URLs. Keep the local web dashboard and backend running on ports 3001 and 8000,
respectively, before building. The pipeline archives Cucumber reports and
artifacts under `test-results/`. Install the Jenkins HTML Publisher plugin to
expose the Cucumber and consolidated HTML reports as build links.

## Adding tests

Add automated Gherkin scenarios under `features/black/` or `features/gray/`
and step definitions under `features/step_definitions/`. Add human-run mobile
cases under `features/manual/` with the `@manual` tag. Do not import application
modules, access the database directly, or intercept app requests when
validating the deployed environment.
