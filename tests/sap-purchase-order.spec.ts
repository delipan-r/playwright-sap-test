import { test, expect } from '@playwright/test';
import { sapEnvironment } from '../src/config/sap-env';
import { SapLaunchpadPage } from '../src/pages/sap-launchpad.page';
import { ManagePurchaseOrdersPage } from '../src/pages/manage-purchase-orders.page';
import { CreatePurchaseOrderPage } from '../src/pages/create-purchase-order.page';
import { ControlEvidence } from '../src/reporting/control-evidence';

test('create a purchase order', async ({ page: initialPage }, testInfo) => {
  test.setTimeout(sapEnvironment.uiTimeoutMs);
  // Playwright-SAP's persistent-context recorder misses the initial page.
  const page = await initialPage.context().newPage();
  await initialPage.close();
  const evidence = new ControlEvidence();
  const launchpad = new SapLaunchpadPage(page);
  const managePurchaseOrders = new ManagePurchaseOrdersPage(page);
  const createPurchaseOrder = new CreatePurchaseOrderPage(page);

  try {
    await evidence.measure('button', 'Playwright role fallback', 'Open Manage Purchase Orders', () =>
      launchpad.loginToManagePurchaseOrders(sapEnvironment),
    );
    await evidence.measure('status/result', 'UI5 role', 'Wait for Manage Purchase Orders to render', () =>
      managePurchaseOrders.waitUntilRendered(sapEnvironment.pageRenderTimeoutMs),
    );
    await evidence.measure('button', 'UI5 role', 'Open purchase order creation', () =>
      managePurchaseOrders.startPurchaseOrderCreation(),
    );
    await evidence.measure('status/result', 'UI5 role', 'Wait for purchase order form', () =>
      createPurchaseOrder.waitUntilRendered(sapEnvironment.pageRenderTimeoutMs),
    );
    await evidence.measure('value-help/popup', 'Playwright role fallback', 'Open Supplier value help', async () => {
      await createPurchaseOrder.openValueHelp(createPurchaseOrder.supplierInput);
      await expect(createPurchaseOrder.valueHelpDialog).toBeVisible();
    });
    await createPurchaseOrder.filterSuppliersByPurchasingOrganization('1710');
    await expect(createPurchaseOrder.firstValueHelpResult).toBeVisible();
    await evidence.measure('table', 'Playwright role fallback', 'Select Supplier 17300001 for organization 1710', async () => {
      await createPurchaseOrder.selectValueHelpResult(/17300001.*1710.*Domestic US Supplier 1/);
      await expect(createPurchaseOrder.supplierInput).not.toHaveValue('');
    });
    await evidence.measure('value-help/popup', 'Playwright role fallback', 'Select first Purchasing Group', () =>
      createPurchaseOrder.selectFirstValueHelpValue(createPurchaseOrder.purchasingGroupInput),
    );
    await evidence.measure('button', 'Playwright role fallback', 'Create standard item', () =>
      createPurchaseOrder.createStandardItem(),
    );
    await evidence.measure('table', 'Playwright role fallback', 'Wait for standard item row', () =>
      expect(createPurchaseOrder.firstStandardItem).toBeVisible(),
    );
    await createPurchaseOrder.openValueHelp(createPurchaseOrder.materialInput);
    await expect(createPurchaseOrder.valueHelpDialog).toBeVisible();
    await expect(createPurchaseOrder.firstValueHelpResult).toBeVisible();
    await evidence.measure('table', 'Playwright role fallback', 'Select Material 26 maintained for plant 1710', () =>
      createPurchaseOrder.selectValueHelpResult(/26.*Pump PX12.*1710/),
    );
    await evidence.measure('textbox', 'Playwright role fallback', 'Validate Plant and fill Quantity and Price', async () => {
      await expect(createPurchaseOrder.plantInput).toHaveValue('1710');
      await createPurchaseOrder.fillItemQuantityAndPrice('1', '1');
    });
    await evidence.measure('button', 'UI5 role', 'Submit purchase order', () =>
      createPurchaseOrder.submitOrder(),
    );
    const purchaseOrderNumber = await evidence.measure(
      'status/result',
      'Playwright role fallback',
      'Capture created purchase order number',
      () => createPurchaseOrder.createdPurchaseOrderNumber(30_000),
    );
    await expect(createPurchaseOrder.newPurchaseOrderHeading).toBeHidden();
    await testInfo.attach('created-purchase-order', {
      body: purchaseOrderNumber,
      contentType: 'text/plain',
    });
  } finally {
    await evidence.attach(testInfo);
    const video = page.video();
    await page.close();
    if (video) {
      const videoPath = testInfo.outputPath('sap-purchase-order.webm');
      await video.saveAs(videoPath);
      await testInfo.attach('sap-purchase-order-video', {
        path: videoPath,
        contentType: 'video/webm',
      });
    }
  }
});
