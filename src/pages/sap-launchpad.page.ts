import type { Page } from '@playwright/test';
import type { sapEnvironment } from '../config/sap-env';

type SapCredentials = Pick<typeof sapEnvironment, 'url' | 'username' | 'password'>;

export class SapLaunchpadPage {
  constructor(private readonly page: Page) {}

  get shell() {
    return this.page.getByRoleUI5('Shell');
  }

  get purchasingTab() {
    return this.page.getByRoleUI5('IconTabFilter', { text: 'Purchasing' });
  }

  get managePurchaseOrdersTile() {
    return this.page.getByText('Manage Purchase Orders', { exact: true });
  }

  async login(credentials: SapCredentials): Promise<void> {
    await this.page.SAPLogin(credentials.username, credentials.password, credentials.url);
  }

  async loginToManagePurchaseOrders(credentials: SapCredentials): Promise<void> {
    const applicationUrl = new URL(credentials.url);
    applicationUrl.hash = 'PurchaseOrder-manage';
    await this.page.SAPLogin(credentials.username, credentials.password, applicationUrl.toString());
  }
}
