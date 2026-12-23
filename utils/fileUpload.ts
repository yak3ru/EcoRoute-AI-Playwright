import type { Page, Locator } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

export async function dragAndDropFile(page: Page, dropZone: Locator, filePath: string) {
  const bytes = Array.from(fs.readFileSync(filePath));
  const transfer = await page.evaluateHandle(
    ({ bytes, name, type }) => {
      const dt = new DataTransfer();
      dt.items.add(new File([new Uint8Array(bytes)], name, { type }));
      return dt;
    },
    {
      bytes,
      name: path.basename(filePath),
      type: filePath.endsWith('.csv') ? 'text/csv' : 'text/plain',
    },
  );
  try {
    await dropZone.waitFor({ state: 'visible' });
    await dropZone.dispatchEvent('dragenter', { dataTransfer: transfer });
    await dropZone.dispatchEvent('dragover', { dataTransfer: transfer });
    await dropZone.dispatchEvent('drop', { dataTransfer: transfer });
  } finally {
    await transfer.dispose();
  }
}
