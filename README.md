# UbiContainer QA automation

Independent QA cases and black-box automation for UbiContainer. This repository
does not include or import the application's source code. Automated Cucumber
steps interact with the public web interface, FastAPI backend, and read-only
Supabase REST API. A separate Appium/XCUITest smoke test launches the Flutter
app in an iOS Simulator and publishes a screenshot.

## Scope

- 30 manual mobile scenario instances: eight report-lifecycle cases (BB-01 to
  BB-08, with BB-08 proposed) and 22 additional app scenarios.
- 16 automated Cucumber scenarios: 13 FastAPI checks, two read-only Supabase
  checks, and one web login smoke check.
- One Appium iOS smoke check verifies the app's login screen and captures it.
- Chromium screenshots attached to failed web scenarios.
- Cucumber and iOS screenshot reports archived by Jenkins.

Automated tests do not create or update records. Manual scenarios tagged
`@qa-data` may change test data; run those only with dedicated accounts in an
isolated QA environment, never production.

The mobile cases are documented in `features/manual/` and remain excluded from
unattended Jenkins execution; Jenkins must not mark them passed without a human
running them. BB-05–BB-07 and selected additional scenarios modify QA test data
and are not automated.

## Requirements

- Node.js 22 or newer for Cucumber; Node.js 24.15 or newer for Appium.
- Flutter SDK available to Jenkins. By default, the pipeline looks in
  `$HOME/flutter`; set `FLUTTER_HOME` if it is installed elsewhere.
- macOS with Xcode, CocoaPods, and an available iOS Simulator.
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
export BACKEND_BASE_URL="http://127.0.0.1:8000"
export SUPABASE_PUBLISHABLE_KEY="sb_publishable_..."
npm test
```

`npm test` runs only Cucumber scenarios tagged `@automated` and creates:

- `test-results/cucumber-html/index.html`
- `test-results/cucumber/cucumber-report.json`

To run the iOS simulator smoke test locally, build the app checkout first,
install QA dependencies, then run the QA script:

```bash
cd /path/to/UbiContainer-QA
npm ci
cd /path/to/UbiContainer
flutter pub get
flutter build ios --simulator --debug --no-codesign
cd /path/to/UbiContainer-QA
export MOBILE_APP_DIR="/path/to/UbiContainer"
export IOS_SIMULATOR_DEVICE="iPhone 18 Pro"
npm run test:mobile:ios
```

`npm ci` installs Appium and the pinned XCUITest driver.

The script checks the login screen and writes
`test-results/mobile-ios/index.html` plus `ios-login-screen.png`. It can also
save `ios-failure.png` when it reaches the app but the check fails. Override
`IOS_SIMULATOR_DEVICE` with a device name shown by
`xcrun simctl list devices available`; set `IOS_SIMULATOR_UDID` to disambiguate
devices with the same name.

The existing Playwright Test runner checks remain separately available with
`npm run test:api` and `npm run test:web`. Do not commit `.env`, passwords,
tokens, or production data.

The backend scenarios verify the configured FastAPI service without creating
records: protected writes are attempted without credentials and must return
401, while invalid registration payloads must be rejected with 422. Set
`BACKEND_BASE_URL` to the QA backend, for example `http://127.0.0.1:8000`.

## Jenkins

Create a macOS Pipeline job pointing at this repository and select `Jenkinsfile`.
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

The Jenkins agent also needs Node.js 24.15+, Flutter, Xcode, CocoaPods, and the
iOS Simulator runtime. Keep the local web dashboard and backend running on
ports 3001 and 8000, respectively, before building. The pipeline checks out the
app repository into `mobile-app` on branch `qa/ios-appium-build-fix` by default
(override with `MOBILE_APP_BRANCH`),
builds it for the simulator, and runs the iOS login smoke check. Set
`FLUTTER_HOME` if Flutter is not at `$HOME/flutter`;
`IOS_SIMULATOR_DEVICE` defaults to `iPhone 18 Pro` and can be overridden with a
device name from `xcrun simctl list devices available`. On this Apple Silicon Mac,
the iOS stage prepends `/opt/homebrew/bin` and `$HOME/.nodejs/bin` to `PATH`.
Install the Jenkins HTML
Publisher plugin to expose the Cucumber, mobile screenshot, and consolidated
HTML reports as links on each build; `test-results/**/*` is archived too.
The iOS build adjusts the pod deployment target only in Jenkins' disposable
checkout to meet the installed Xcode SDK minimum; it does not change the app
repository.

The app's public `main` still has unresolved build references; this QA pipeline
uses the isolated `qa/ios-appium-build-fix` app branch instead. That branch was
compiled for the iOS Simulator and passed the Appium login smoke locally. The
app's `main` remains unchanged; set `MOBILE_APP_BRANCH` to another published,
buildable branch when needed.

## Adding tests

Add automated Gherkin scenarios under `features/black/` or `features/gray/`
and step definitions under `features/step_definitions/`. Add human-run mobile
cases under `features/manual/` with the `@manual` tag. Do not import application
modules, access the database directly, or intercept app requests when
validating the deployed environment.
