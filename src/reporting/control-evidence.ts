import type { TestInfo } from '@playwright/test';

export type ControlCategory =
  | 'textbox'
  | 'dropdown'
  | 'table'
  | 'value-help/popup'
  | 'button'
  | 'status/result';

export type LocatorFamily = 'UI5 role' | 'UI5 direct' | 'SID role' | 'SID direct' | 'Playwright role fallback';

interface ControlEvidenceEntry {
  category: ControlCategory;
  locatorFamily: LocatorFamily;
  operation: string;
  outcome: 'passed' | 'failed';
  durationMs: number;
  error?: string;
}

export class ControlEvidence {
  private readonly entries: ControlEvidenceEntry[] = [];

  async measure<T>(
    category: ControlCategory,
    locatorFamily: LocatorFamily,
    operation: string,
    action: () => Promise<T>,
  ): Promise<T> {
    const startedAt = Date.now();

    try {
      const result = await action();
      this.entries.push({ category, locatorFamily, operation, outcome: 'passed', durationMs: Date.now() - startedAt });
      return result;
    } catch (error) {
      this.entries.push({
        category,
        locatorFamily,
        operation,
        outcome: 'failed',
        durationMs: Date.now() - startedAt,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  async attach(testInfo: TestInfo): Promise<void> {
    await testInfo.attach('playwright-sap-control-evidence', {
      body: JSON.stringify(this.entries, null, 2),
      contentType: 'application/json',
    });
  }
}
