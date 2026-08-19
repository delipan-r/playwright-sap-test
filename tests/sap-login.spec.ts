import { test, expect } from '@playwright/test';
import { sapEnvironment } from '../src/config/sap-env';
import { SapLaunchpadPage } from '../src/pages/sap-launchpad.page';

test('log in to SAP Fiori Launchpad', async ({ page }) => {
  const launchpad = new SapLaunchpadPage(page);

  await launchpad.login(sapEnvironment);
  await expect(launchpad.shell).toBeVisible();
});
