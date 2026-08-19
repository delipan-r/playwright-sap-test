import { expect, type Locator, type Page } from '@playwright/test';

export class CreatePurchaseOrderPage {
  constructor(private readonly page: Page) {}

  get pageRoot() {
    return this.page.getByRoleUI5('ObjectPageLayout');
  }

  get supplierInput() {
    return this.page.getByRole('textbox', { name: 'Supplier', exact: true });
  }

  get currencyInput() {
    return this.page.getByRole('textbox', { name: 'Currency', exact: true });
  }

  get purchasingGroupInput() {
    return this.page.getByRole('textbox', { name: 'Purchasing Group', exact: true });
  }

  get purchasingOrganizationInput() {
    return this.page.getByRole('textbox', { name: 'Purchasing Organization', exact: true });
  }

  get companyCodeInput() {
    return this.page.getByRole('textbox', { name: 'Company Code', exact: true });
  }

  get valueHelpDialog() {
    return this.page.getByRole('dialog');
  }

  get firstValueHelpResult() {
    return this.valueHelpDialog.getByRole('row').nth(1);
  }

  get valueHelpSearchInput() {
    return this.valueHelpDialog.getByRole('searchbox', { name: 'Search' });
  }

  get valueHelpGoButton() {
    return this.valueHelpDialog.getByRole('button', { name: 'Go', exact: true });
  }

  get valueHelpShowFiltersButton() {
    return this.valueHelpDialog.getByRole('button', { name: 'Show Filters', exact: true });
  }

  get valueHelpPurchasingOrganizationInput() {
    return this.valueHelpDialog.getByRole('textbox', { name: 'Purch. Organization:', exact: true });
  }

  get valueHelpItemsHeading() {
    return this.valueHelpDialog.getByRole('heading', { name: /^Items \(\d+\)$/ });
  }

  get itemsGrid() {
    return this.page.getByRole('grid', { name: /^Items \(\d+\)/ });
  }

  get firstStandardItem() {
    return this.itemsGrid.getByRole('row').nth(1);
  }

  get materialInput() {
    return this.firstStandardItem.getByRole('textbox', { name: 'Material', exact: true });
  }

  get plantInput() {
    return this.firstStandardItem.getByRole('textbox', { name: 'Plant', exact: true });
  }

  get orderQuantityInput() {
    return this.firstStandardItem.getByRole('textbox', { name: 'Order Quantity', exact: true });
  }

  get netOrderPriceInput() {
    return this.firstStandardItem.getByRole('textbox', { name: 'Net Order Price', exact: true });
  }

  get createStandardItemButton() {
    return this.page.getByRole('toolbar', { name: 'Items', exact: true }).getByRole('button', { name: 'Create' });
  }

  get orderButton() {
    return this.page.getByRoleUI5('Button', { text: 'Order' });
  }

  get newPurchaseOrderHeading() {
    return this.page.getByRole('heading', { name: 'New Purchase Order', exact: true });
  }

  async waitUntilRendered(timeoutMs: number): Promise<void> {
    await expect(this.pageRoot).toBeVisible({ timeout: timeoutMs });
  }

  async openValueHelp(input: Locator): Promise<void> {
    await input.press('F4');
  }

  async selectFirstValueHelpResult(): Promise<void> {
    await this.firstValueHelpResult.click();
  }

  async selectValueHelpResult(name: RegExp): Promise<void> {
    await this.valueHelpDialog.getByRole('row', { name }).click();
    await expect(this.valueHelpDialog).toBeHidden();
  }

  async valueHelpResultTexts(limit: number): Promise<string[]> {
    return this.valueHelpDialog.getByRole('row').allTextContents().then((rows) => rows.slice(1, limit + 1));
  }

  async searchValueHelp(query: string): Promise<void> {
    await this.valueHelpSearchInput.fill(query);
    await this.valueHelpGoButton.click();
  }

  async filterSuppliersByPurchasingOrganization(organization: string): Promise<void> {
    const previousHeading = await this.valueHelpItemsHeading.textContent();
    await this.valueHelpSearchInput.fill('');
    await this.valueHelpShowFiltersButton.click();
    await this.valueHelpPurchasingOrganizationInput.fill(organization);
    await expect(this.valueHelpPurchasingOrganizationInput).toHaveValue(organization);
    await this.valueHelpPurchasingOrganizationInput.press('Enter');
    await this.valueHelpGoButton.click();
    if (previousHeading) {
      await expect(this.valueHelpItemsHeading).not.toHaveText(previousHeading);
    }
  }

  async selectFirstValueHelpValue(input: Locator): Promise<void> {
    await this.openValueHelp(input);
    await expect(this.valueHelpDialog).toBeVisible();
    await expect(this.firstValueHelpResult).toBeVisible();
    await this.selectFirstValueHelpResult();
    await expect(this.valueHelpDialog).toBeHidden();
  }

  async createStandardItem(): Promise<void> {
    await this.createStandardItemButton.click();
  }

  async fillItemQuantityAndPrice(quantity: string, price: string): Promise<void> {
    await this.orderQuantityInput.fill(quantity);
    await this.netOrderPriceInput.fill(price);
  }

  async submitOrder(): Promise<void> {
    await this.orderButton.click();
  }

  async createdPurchaseOrderNumber(timeoutMs: number): Promise<string> {
    const purchaseOrderPattern = /PurchaseOrder(?:=|%3D)(?:'|%27)?([0-9]+)/;
    await this.page.waitForURL((url) => purchaseOrderPattern.test(url.toString()), { timeout: timeoutMs });
    const match = this.page.url().match(purchaseOrderPattern);
    if (!match) {
      throw new Error('Purchase order number was not present in the post-save URL');
    }
    return match[1];
  }
}