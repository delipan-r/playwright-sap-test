# SAP Purchase Order Playwright Tests

End-to-end Playwright tests for an SAP Fiori launchpad and the **Manage Purchase Orders** application. The suite uses [`playwright-sap`](https://playwright-sap.dev/) locators and login helpers, page objects, video recording, and JSON control evidence.

> [!WARNING]
> `npm run test:sap-po` submits a real purchase order. Run it only against an approved test system with disposable test data.

## Prerequisites

- Node.js 20.12 or newer (the configuration uses `process.loadEnvFile`)
- npm
- Network access to the target SAP Fiori system
- An SAP user that can open **Manage Purchase Orders** and create purchase orders
- Test data matching the current scenario:
  - purchasing organization and plant `1710`
  - supplier `17300001` (`Domestic US Supplier 1`)
  - material `26` (`Pump PX12`)

## Installation

1. Clone the repository and enter its directory:

   ```powershell
   git clone <repository-url> BFS-Temp
   Set-Location BFS-Temp
   ```

   If the repository is already available locally, open a terminal in its root directory instead.

2. Confirm that the installed Node.js version meets the requirement:

   ```powershell
   node --version
   npm --version
   ```

3. Install the exact dependency versions recorded in `package-lock.json`:

   ```powershell
   npm ci
   ```

4. Install the Chromium browser used by the configured Playwright project:

   ```powershell
   npx playwright install chromium
   ```

5. Create a local environment file from the template:

   ```powershell
   Copy-Item .env.example .env
   ```

6. Edit `.env` with credentials for the target SAP system:

   ```dotenv
   SAP_URL=https://your-sap-host.example.com/sap/bc/ui2/flp?sap-client=102
   SAP_USERNAME=your-username
   SAP_PASSWORD=your-password
   SAP_UI_TIMEOUT_MS=180000
   SAP_PAGE_RENDER_TIMEOUT_MS=120000
   ```

7. Verify the installation without opening a browser or changing SAP data:

   ```powershell
   npx playwright test --list
   ```

`SAP_URL`, `SAP_USERNAME`, and `SAP_PASSWORD` are required. Timeout values are optional positive integers in milliseconds; `SAP_PAGE_RENDER_TIMEOUT_MS` cannot exceed `SAP_UI_TIMEOUT_MS`. The `.env` file is ignored by Git and must not be committed.

## Run the tests

Start with the login test to verify the URL, credentials, connectivity, and Fiori shell without creating business data:

```powershell
npm run test:sap-login
```

Run the purchase-order scenario only after the login check passes:

```powershell
npm run test:sap-po
```

The purchase-order test opens **Manage Purchase Orders**, creates a standard item, selects the configured supplier and material, sets quantity and price to `1`, submits the order, and records the created purchase-order number.

Useful direct Playwright commands:

```powershell
# List discovered tests without executing them
npx playwright test --list

# Run one test by title
npx playwright test tests/sap-purchase-order.spec.ts --project=chromium -g "create a purchase order"

# Launch Playwright's interactive test runner
npx playwright test --ui
```

Tests run in a visible Chromium window with a 500 ms action delay. Keep the test browser available and avoid interacting with it during a run.

## Results and evidence

Each run writes:

- the HTML report to `playwright-report/`
- test artifacts and attachments to `test-results/`
- a video for every test
- a trace on the first retry in CI
- `created-purchase-order`, a text attachment containing the created order number
- `playwright-sap-control-evidence`, a JSON attachment containing measured operations, locator families, outcomes, and durations

Open the latest HTML report with:

```powershell
npx playwright show-report
```

Open a saved trace with:

```powershell
npx playwright show-trace path\to\trace.zip
```

Both output directories are ignored by Git. The existing `playwright-report/archive/` content is retained historical evidence, not the automatic destination for new runs.

## Troubleshooting

- **Missing required environment variable**: confirm `.env` exists in the repository root and contains all three required values.
- **Invalid timeout**: use positive whole milliseconds no greater than `180000`; keep the page-render timeout at or below the UI timeout.
- **Login succeeds but the PO test fails**: verify the user has access to the `PurchaseOrder-manage` intent and that the supplier, material, organization, and plant listed above exist in the target client.
- **A locator times out**: inspect the video and HTML report first. SAP labels or available value-help rows may differ between systems.
- **CI needs a display**: the current configuration runs headed locally and in CI. CI uses one worker and two retries, so provide a graphical display (for example, Xvfb on Linux). Local runs use the machine's default worker count and do not retry.

## Project structure

```text
src/config/       Environment loading and validation
src/pages/        SAP Fiori page objects and locators
src/reporting/    Control evidence collection
tests/            Playwright test specifications
playwright.config.ts
```

When changing the workflow, keep SAP-specific selectors in the relevant page object and assertions or business intent in the test specification.