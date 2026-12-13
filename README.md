# EcoRoute AI - Playwright Test Automation

## Project Overview

This project contains the automated end-to-end test suite for EcoRoute AI, developed as a final project for Testing and Quality Assurance (TestQUA).

EcoRoute AI is a waste collection management system designed to improve waste generation prediction, collection planning, and route optimization in Barangay Talamban, Cebu City.

The automation suite verifies the functionality, input validation, and reliability of six major system modules using Playwright.

## Application Under Test

- Application: EcoRoute AI
- Website: https://ecorouteai.com/
- Testing Framework: Playwright
- Programming Language: JavaScript
- Browser: Chromium
- Design Pattern: Page Object Model (POM)

## Testing Objectives

- Verify the functionality of major system modules.
- Validate user inputs and error handling.
- Automate historical waste data imports through CSV drag-and-drop.
- Verify account registration, onboarding, and authentication.
- Validate collection area selection and truck management.
- Generate HTML test reports and video recordings.
- Improve test repeatability through automated test account management.

## Test Execution Summary

| Module | Total | Passed | Failed |
|---|---:|---:|---:|
| Authentication | 4 | 4 | 0 |
| Dashboard | 3 | 3 | 0 |
| Onboarding | 5 | 5 | 0 |
| Waste Data Analytics | 9 | 9 | 0 |
| Route Planning | 4 | 4 | 0 |
| Truck Management | 5 | 5 | 0 |
| **Total** | **30** | **30** | **0** |

**Final Pass Rate: 100%**

## Test Case Coverage

### Authentication

| Test ID | Test Scenario |
|---|---|
| AUTH-01 | Login with valid credentials |
| AUTH-02 | Reject invalid credentials |
| AUTH-03 | Validate empty login fields |
| AUTH-04 | Logout successfully |

### Dashboard

| Test ID | Test Scenario |
|---|---|
| DASH-01 | Display dashboard summary cards |
| DASH-02 | Navigate through waste collection history |
| DASH-03 | Display AI prediction insight |

### Onboarding

| Test ID | Test Scenario |
|---|---|
| ONB-01 | Select Talamban collection areas |
| ONB-02 | Drag and drop historical waste CSV |
| ONB-03 | Remove uploaded historical waste CSV |
| ONB-04 | Reject unsupported file format |
| ONB-05 | Complete onboarding with waste data and truck |

### Waste Data Analytics

| Test ID | Test Scenario |
|---|---|
| WD-01 | Display historical waste collection records |
| WD-02 | Search for an existing collection area |
| WD-03 | Search for a nonexistent collection area |
| WD-04 | Filter biodegradable waste records |
| WD-05 | Change the historical date range |
| WD-06 | Drag and drop and validate historical waste CSV |
| WD-07 | Successfully import historical waste CSV |
| WD-08 | Detect existing records and cancel overwrite |
| WD-09 | Export waste data as CSV |

### Route Planning

| Test ID | Test Scenario |
|---|---|
| RP-01 | Display Route Planning dashboard |
| RP-02 | Select today and validate unavailable operation dates |
| RP-03 | View predefined Talamban collection areas |
| RP-04 | Search predefined collection areas |

### Truck Management

| Test ID | Test Scenario |
|---|---|
| TRK-01 | View registered collection trucks |
| TRK-02 | Reject missing required truck information |
| TRK-03 | Reject invalid truck capacity |
| TRK-04 | Successfully register a collection truck |
| TRK-05 | Update collection truck information |

## Project Structure

```text
EcoRoute-AI-Playwright/
├── fixtures/
│   ├── Historical Waste Data.csv
│   └── invalid-file.txt
├── pages/
│   ├── AccountPage.js
│   ├── LoginPage.js
│   ├── DashboardPage.js
│   ├── OnboardingPage.js
│   ├── WasteDataPage.js
│   ├── RoutePlanningPage.js
│   └── TruckManagementPage.js
├── tests/
│   ├── authentication.spec.js
│   ├── dashboard.spec.js
│   ├── onboarding.spec.js
│   ├── waste-data.spec.js
│   ├── route-planning.spec.js
│   └── trucks.spec.js
├── utils/
│   ├── fileUpload.js
│   └── qaSession.js
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── playwright.config.js
└── README.md
```

## Prerequisites

Ensure that the following are installed:

- Node.js
- npm
- Git

An internet connection and an authorized EcoRoute AI test account are also required.

## Installation

Clone the repository:

```bash
git clone https://github.com/yak3ru/EcoRoute-AI-Playwright.git
```

Navigate to the project directory:

```bash
cd EcoRoute-AI-Playwright
```

Install the required dependencies:

```bash
npm ci
```

Install the Chromium browser:

```bash
npx playwright install chromium
```

## Environment Configuration

Create a `.env` file in the root directory using `.env.example` as a reference.

```env
TEST_USERNAME="your_test_username"
TEST_PASSWORD="your_test_password"

QA_EMAIL_BASE="your_test_email@gmail.com"
ONBOARDING_PASSWORD="your_onboarding_password"

ALLOW_TEST_WRITES=true
```

The primary test account must have completed onboarding, contain historical waste records, have at least one registered truck, and have no active collection operation.

The QA email must support email aliases using plus addressing.

Test credentials are provided separately for security purposes.

Only enable test writes when using an authorized testing workspace.

## Running the Tests

### Run all 30 test cases

```bash
npx playwright test
```

### Run with the browser visible

```bash
npx playwright test --headed
```

### List all test cases

```bash
npx playwright test --list
```

### Run an individual module

```bash
npx playwright test tests/authentication.spec.js
npx playwright test tests/dashboard.spec.js
npx playwright test tests/onboarding.spec.js
npx playwright test tests/waste-data.spec.js
npx playwright test tests/route-planning.spec.js
npx playwright test tests/trucks.spec.js
```

### Run a specific test case

```bash
npx playwright test -g "WD-01" --headed
```

## Automated Test Account Management

The onboarding module automatically generates a unique temporary QA account for test execution.

The account management process includes:

1. Generating a unique username and email alias.
2. Registering the temporary account.
3. Saving the authenticated browser session.
4. Executing the five onboarding test cases.
5. Completing onboarding.
6. Deleting the temporary account after successful completion.

This approach allows the onboarding tests to be executed repeatedly without manually creating a new account.

The primary test account is separate from the temporary onboarding account.

If onboarding fails before completion, the temporary account may be retained because incomplete accounts cannot access account settings.

## CSV Drag-and-Drop Automation

The automation suite uses the provided Historical Waste Data.csv file containing 1,224 historical waste records across 17 predefined Talamban collection areas.

The CSV fixture is used in both the Onboarding and Waste Data Analytics modules.

The automated scenarios include:

- Drag-and-drop file upload
- CSV validation
- Removal of uploaded files
- Unsupported file format validation
- Successful historical data import
- Duplicate record detection
- Overwrite confirmation cancellation
- CSV export validation

## Test Automation Approach

The project follows the Page Object Model design pattern to separate application locators, reusable actions, and test assertions.

The automation suite uses:

- Reusable page objects
- Playwright fixtures
- Environment-based credentials
- Web-first assertions
- API response synchronization
- Dynamic test data generation
- Automated account registration and cleanup
- Temporary truck creation and cleanup
- Sequential test execution

## HTML Test Report

After executing the tests, open the generated HTML report using:

```bash
npx playwright show-report
```

The HTML report provides:

- Test execution results
- Passed and failed test counts
- Individual test durations
- Error details
- Screenshots
- Video recordings
- Trace information for failed tests

The generated report is stored in:

```text
playwright-report/
```

## Video Recording

Playwright is configured to record test execution.

Individual test recordings are stored in:

```text
test-results/
```

The recordings can also be accessed through the generated HTML report.

## Security and Data Protection

Sensitive credentials are stored in a local `.env` file and excluded from version control.

The automation must only be executed using authorized test accounts and test data.

Generated reports and recordings should be reviewed before sharing to ensure that sensitive information is not exposed.

## Final Results

The final test execution successfully completed all 30 automated test cases using Chromium, achieving a 100% pass rate.

The project demonstrates automated functional testing, input validation, reusable test architecture, CSV file handling, and automated test account management.

## Academic Purpose

Developed in partial fulfillment of the final project requirements for Testing and Quality Assurance (TestQUA).