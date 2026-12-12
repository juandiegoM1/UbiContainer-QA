# UbiContainer QA automation

Independent QA cases and automation for the UbiContainer web dashboard and
its API contracts. This repository does not include application source code.
The Jenkins pipeline runs black-box browser scenarios and gray-box FastAPI /
Supabase checks; it does not build or launch the mobile app.

## Test scope and counts

- **16 automated black-box scenarios** for login, recovery, browser validation,
  and unauthenticated access to the dashboard routes.
- **16 automated gray-box scenarios:** 13 FastAPI checks and three read-only
  Supabase checks.
- **10 manual black-box dashboard scenarios** for authenticated administration
  flows, listed in `features/manual/dashboard-admin.feature`.
- **10 documented white-box cases** for dashboard source units, listed in
  `test-cases/dashboard-test-cases.md`. They are not executed by this
  repository's Jenkins job because the application source is maintained
  separately.

The Jenkins job executes the 32 automated Cucumber scenarios tagged
`@automated`. Mobile manual feature files from earlier work remain in the
repository for reference, but are outside the current dashboard scope and are
not executed or reported as passed by Jenkins.

## Safety

Automated checks do not create or update records. Manual dashboard cases that
change report states or send messages must use dedicated QA accounts and
identified test records in an isolated QA environment, never production.
Never commit `.env` files, passwords, tokens, or production data. The tests use
only the Supabase publishable key; never configure a `service_role` key.

## Requirements

- Node.js 22 or newer.
- Chromium dependencies on the Jenkins agent.
- Network access from the test runner to the configured QA web and API URLs.

## Run locally

Install dependencies and the browser once:

```bash
npm ci
npx playwright install chromium
```

Set the environment variables for an isolated QA/staging environment. The
dashboard and backend must already be running at their configured URLs.

```bash
export WEB_BASE_URL="http://127.0.0.1:3001"
export API_BASE_URL="https://your-project.supabase.co"
export BACKEND_BASE_URL="http://127.0.0.1:8000"
export SUPABASE_PUBLISHABLE_KEY="sb_publishable_..."
npm test
```

`npm test` runs the 32 Cucumber scenarios tagged `@automated` and creates:

- `test-results/cucumber/cucumber-report.json`

The Cucumber Reports Jenkins plugin reads this JSON and creates the HTML
execution report in Jenkins. The white-box cases are a separate code-level
catalog; do not treat them as executed until they are run with the dashboard's
unit test suite.

Playwright Test checks remain separately available with `npm run test:api` and
`npm run test:web`.

## Jenkins

The `UbiContainer-QA` Pipeline job must use **Pipeline script from SCM**,
repository `https://github.com/juandiegoM1/UbiContainer-QA.git`, branch
`*/main`, and script path `Jenkinsfile`. The pipeline reads the URLs from
`Jenkinsfile` and requires a Jenkins Secret Text credential with ID
`supabase-publishable-key`.

The Jenkins agent needs Node.js 24 or newer and access to the dashboard and API
URLs. Keep the local dashboard and backend running on ports 3001 and 8000
before building. Jenkins needs the **Cucumber Reports** plugin to process the
JSON and the **HTML Publisher** plugin for the static case catalog. Each build
publishes the Cucumber Reports HTML from
`test-results/cucumber/cucumber-report.json`, publishes **Catálogo de casos
QA** separately, and archives `test-results/` as build artifacts.
The Cucumber report is the execution result; the catalog is not an execution
result.

## Adding tests

- Automated black-box dashboard cases go in `features/black/`.
- Gray-box API contract cases go in `features/gray/`.
- Manual dashboard cases go in `features/manual/` with `@manual`.
- White-box cases belong beside the application source and are summarized in
  `test-cases/dashboard-test-cases.md`; add them to Jenkins only when their
  source-side test suite is available in the tested revision.

Do not import application modules, use direct database access, or intercept
application requests when validating the deployed QA environment.
