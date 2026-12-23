# EcoRoute AI | Playwright end-to-end tests

The 32 Chromium scenarios exercise [EcoRoute AI](https://ecorouteai.com/) as a waste collection planner for Talamban. Route planning covers operation dates, collection areas and vehicles. History covers collection records, dashboard periods and CSV files. The suite follows the [Playwright reference project](https://github.com/deanbarquio/playwright-automation) and uses the assignment's top-level page and data folders.

## Run locally

Use Node.js 22 LTS or 24 LTS and npm. Open a terminal in the extracted folder containing package.json.

```sh
npm ci
npx playwright install chromium
```

If you already have the original private `.env`, copy it into this directory locally. Otherwise copy `.env.example` to `.env.test` and fill in the values below. Process environment variables take precedence, followed by `.env.test` and then `.env`.

| Variable | Purpose |
| --- | --- |
| BASE_URL | Defaults to https://ecorouteai.com/ |
| TEST_USERNAME, TEST_PASSWORD | Dedicated QA login with completed onboarding, at least one truck, Talamban areas and the supplied historical data, including biodegradable records at USC Talamban Campus |
| QA_EMAIL_BASE | An address you control that supports plus aliases for temporary test users |
| ONBOARDING_PASSWORD | A test-only password that meets signup rules |
| ALLOW_TEST_WRITES | Set to `true` only on an approved test workspace to run the full suite. Missing settings cause clear failures instead of silently skipping tests. |
| RECORD_VIDEO | Optional. Use `true` for per-test recordings of successful runs as well as failures. |

```sh
npm run typecheck
npm test
npm run report
```

| Command | Purpose |
| --- | --- |
| `npm test -- --list` | List all cases without starting a browser |
| `npm test -- -g "TC-13"` | Run a single case independently |
| `npm test -- -g "TC-0[2356]"` | Run the four public scenarios without credentials |
| `npm run test:headed` | Watch the suite with one worker |
| `npm run test:ui` | Inspect tests in Playwright UI mode |

## Test design and cleanup

- `playwright.config.ts` enables fully parallel scheduling with two workers by default. Repeated sign-ins can trigger EcoRoute's rate limit. If the app asks you to wait, let the limit clear before running again.
- `tests/fixtures/index.ts` keeps a signed-in snapshot in worker memory for feature tests. Each test gets a fresh browser context. Authentication scenarios use their own sessions. No login state is committed.
- `pages/` contains page objects. `utils/fileUpload.ts` dispatches real browser drag and drop events. `test-data/` contains constants and the original valid and invalid files.
- TC-14 through TC-18, TC-30 and TC-31 register unique temporary accounts. The fixture completes unfinished onboarding when needed to access settings, checks username and email, then deletes only its own temporary account. CSV writes run there. TC-30 and TC-31 each seed their own history.
- TC-21 through TC-23 use unique test truck names. Cleanup checks the vehicle list before removing that exact truck. An interruption or failed cleanup may leave test data. Review the terminal and verify the generated identity before removing any leftover record.
- Screenshots, traces and videos on failure go to `test-results/`. Run `npm run report` to open the HTML report. Keep raw artifacts private because browser actions, steps and downloads can contain credentials or account data.

## Submission
 
[View the Chromium report screenshot](evidence/EcoRoute-Results.png) from 17 December 2026. All 32 tests passed in 6.8 minutes with two workers, no skips and no flaky results. The verification environment used a separate Chromium executable and network proxy with trace and video capture disabled for the full run. The distributed configuration uses Playwright Chromium and retains failure artifacts.


Use the clean source ZIP, a repository link and a screenshot of the report summary. Record the headed run if a continuous demonstration is required. Before sharing, check the video for private data. Upload the recording to Google Drive, select **Anyone with the link** and **Viewer**, then test the link in a signed-out window. Keep local credentials, dependencies, Git metadata and raw reports out of the ZIP.

## Test case matrix

The original suite used AUTH, DASH, RP, ONB, TRK and WD identifiers. The legacy column preserves that mapping. TC-05 and TC-06 add direct guest navigation and a mobile interaction.

| ID | Scenario and expected result | Module | Priority | Spec file path | Legacy |
| --- | --- | --- | --- | --- | --- |
| TC-01 | Valid credentials open the dashboard | Authentication | High | [tests/e2e/auth/authentication.spec.ts](tests/e2e/auth/authentication.spec.ts) | AUTH-01 |
| TC-02 | Invalid credentials show an error and keep the user on Login | Authentication | High | [tests/e2e/auth/authentication.spec.ts](tests/e2e/auth/authentication.spec.ts) | AUTH-02 |
| TC-03 | Empty login requires a username or email | Authentication | Medium | [tests/e2e/auth/authentication.spec.ts](tests/e2e/auth/authentication.spec.ts) | AUTH-03 |
| TC-04 | Logout clears access to the dashboard | Authentication | High | [tests/e2e/auth/authentication.spec.ts](tests/e2e/auth/authentication.spec.ts) | AUTH-04 |
| TC-05 | Guests opening Route Planning are redirected to Login | Authentication | High | [tests/e2e/auth/authentication.spec.ts](tests/e2e/auth/authentication.spec.ts) | New |
| TC-06 | Mobile users can reveal and mask a password without losing it | Authentication | Low | [tests/e2e/auth/authentication.spec.ts](tests/e2e/auth/authentication.spec.ts) | New |
| TC-07 | Dashboard shows four populated collection summaries | Dashboard | High | [tests/e2e/dashboard/dashboard.spec.ts](tests/e2e/dashboard/dashboard.spec.ts) | DASH-01 |
| TC-08 | History goes back seven days and returns to the current week | Dashboard | Medium | [tests/e2e/dashboard/dashboard.spec.ts](tests/e2e/dashboard/dashboard.spec.ts) | DASH-02 |
| TC-09 | AI insight shows a prediction label and explanatory text | Dashboard | Medium | [tests/e2e/dashboard/dashboard.spec.ts](tests/e2e/dashboard/dashboard.spec.ts) | DASH-03 |
| TC-10 | Route Planning shows operation controls, metrics and details | Route planning | Medium | [tests/e2e/routes/route-planning.spec.ts](tests/e2e/routes/route-planning.spec.ts) | RP-01 |
| TC-11 | Calendar allows today and disables unavailable dates | Route planning | Medium | [tests/e2e/routes/route-planning.spec.ts](tests/e2e/routes/route-planning.spec.ts) | RP-02 |
| TC-12 | Area dialog lists USC Talamban Campus with a map and selection count | Route planning | Low | [tests/e2e/routes/route-planning.spec.ts](tests/e2e/routes/route-planning.spec.ts) | RP-03 |
| TC-13 | Area search shows one campus match or an empty result | Route planning | High | [tests/e2e/routes/route-planning.spec.ts](tests/e2e/routes/route-planning.spec.ts) | RP-04 |
| TC-14 | Clearing all areas disables Continue and selecting all enables it | Onboarding | High | [tests/e2e/onboarding/onboarding.spec.ts](tests/e2e/onboarding/onboarding.spec.ts) | ONB-01 |
| TC-15 | Dropping 1,224 valid CSV records enables the truck step | Onboarding | High | [tests/e2e/onboarding/onboarding.spec.ts](tests/e2e/onboarding/onboarding.spec.ts) | ONB-02 |
| TC-16 | Removing a validated CSV restores the drop zone | Onboarding | Medium | [tests/e2e/onboarding/onboarding.spec.ts](tests/e2e/onboarding/onboarding.spec.ts) | ONB-03 |
| TC-17 | A text file shows a CSV error and leaves no preview | Onboarding | High | [tests/e2e/onboarding/onboarding.spec.ts](tests/e2e/onboarding/onboarding.spec.ts) | ONB-04 |
| TC-18 | Finishing onboarding with a CSV and truck opens the dashboard | Onboarding | High | [tests/e2e/onboarding/onboarding.spec.ts](tests/e2e/onboarding/onboarding.spec.ts) | ONB-05 |
| TC-19 | Truck list shows a vehicle name and availability | Truck management | Medium | [tests/e2e/routes/trucks.spec.ts](tests/e2e/routes/trucks.spec.ts) | TRK-01 |
| TC-20 | Submitting a blank truck form requires a name | Truck management | High | [tests/e2e/routes/trucks.spec.ts](tests/e2e/routes/trucks.spec.ts) | TRK-02 |
| TC-21 | Zero capacity triggers a warning and keeps the form open | Truck management | High | [tests/e2e/routes/trucks.spec.ts](tests/e2e/routes/trucks.spec.ts) | TRK-03 |
| TC-22 | A new unavailable truck appears with 5,000 kg capacity | Truck management | High | [tests/e2e/routes/trucks.spec.ts](tests/e2e/routes/trucks.spec.ts) | TRK-04 |
| TC-23 | Editing a new truck updates its capacity to 6,000 kg | Truck management | High | [tests/e2e/routes/trucks.spec.ts](tests/e2e/routes/trucks.spec.ts) | TRK-05 |
| TC-24 | All Time history shows area, waste type and collection status | Waste data | Medium | [tests/e2e/waste-data/waste-data.spec.ts](tests/e2e/waste-data/waste-data.spec.ts) | WD-01 |
| TC-25 | Campus search limits all displayed rows to matching areas | Waste data | High | [tests/e2e/waste-data/waste-data.spec.ts](tests/e2e/waste-data/waste-data.spec.ts) | WD-02 |
| TC-26 | An unknown area shows an empty message and zero rows | Waste data | Medium | [tests/e2e/waste-data/waste-data.spec.ts](tests/e2e/waste-data/waste-data.spec.ts) | WD-03 |
| TC-27 | Biodegradable filter hides all other waste types | Waste data | High | [tests/e2e/waste-data/waste-data.spec.ts](tests/e2e/waste-data/waste-data.spec.ts) | WD-04 |
| TC-28 | Date range cycles through 30 days and 7 days back to All Time | Waste data | Medium | [tests/e2e/waste-data/waste-data.spec.ts](tests/e2e/waste-data/waste-data.spec.ts) | WD-05 |
| TC-29 | Dropping a valid CSV previews 1,224 rows and allows cancellation | Waste data | High | [tests/e2e/waste-data/waste-data.spec.ts](tests/e2e/waste-data/waste-data.spec.ts) | WD-06 |
| TC-30 | Importing historical data writes records and returns a campus match | Waste data | High | [tests/e2e/waste-data/waste-data.spec.ts](tests/e2e/waste-data/waste-data.spec.ts) | WD-07 |
| TC-31 | Duplicate records trigger an overwrite prompt that can be cancelled | Waste data | High | [tests/e2e/waste-data/waste-data.spec.ts](tests/e2e/waste-data/waste-data.spec.ts) | WD-08 |
| TC-32 | All Time export downloads a CSV with five headers and data | Waste data | High | [tests/e2e/waste-data/waste-data.spec.ts](tests/e2e/waste-data/waste-data.spec.ts) | WD-09 |
