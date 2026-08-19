import { expect, type Page } from '@playwright/test';

export class ManagePurchaseOrdersPage {
  constructor(private readonly page: Page) {}

  get pageRoot() {
    return this.page.getByRoleUI5('DynamicPage');
  }

  get createButton() {
    return this.page.getByRoleUI5('Button', { text: 'Create' });
  }

  async waitUntilRendered(timeoutMs: number): Promise<void> {
    await expect(this.pageRoot).toBeVisible({ timeout: timeoutMs });
  }

  async startPurchaseOrderCreation(): Promise<void> {
    await this.createButton.click();
  }
}