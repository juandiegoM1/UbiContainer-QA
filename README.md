# UbiContainer QA automation

Independent black-box smoke tests for the deployed UbiContainer web application
and API. This repository does not include or import the application's source
code. Tests interact only through browser navigation and HTTP requests.

## Scope

- API availability and read-only container-list validation.
- Web login page availability and required-email browser validation.
- Chromium headless execution with JUnit and HTML reports for Jenkins.

The current tests do not create or update records. Run them against an approved
QA/staging environment, not production.

## Requirements

- Node.js 20 or newer.
- Network access from the test runner to the target web and API URLs.
- Playwright Chromium dependencies on the Jenkins agent.

## Run locally

Install dependencies and browser once:

```bash
npm ci
npx playwright install chromium
```

Set the environment URLs for the QA/staging deployment:

```bash
export WEB_BASE_URL="https://your-qa-web.example"
export API_BASE_URL="https://your-qa-api.example"
npm test
```

Run one layer at a time:

```bash
npm run test:api
npm run test:web
```

The configs fail with a clear message if their target URL is missing. Do not
commit `.env`, passwords, tokens, or production data.

## Jenkins

Create a Pipeline job pointing at this repository and select `Jenkinsfile`.
Configure `WEB_BASE_URL` and `API_BASE_URL` as job/environment variables that
point to the QA deployment. Keep any credentials in Jenkins Credentials, never
in this public repository. The pipeline publishes JUnit results and archives
the HTML reports and failure artifacts under `test-results/`.

The Jenkins agent needs Node.js 20+ and the system libraries required by
Playwright Chromium.

## Adding tests

Add browser scenarios under `tests/web/` and read-only API scenarios under
`tests/api/`. Assert externally visible behavior and HTTP contracts; do not
import application modules, access its database directly, or intercept app
requests when validating the deployed environment.
