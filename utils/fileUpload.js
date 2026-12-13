const fs = require('node:fs');
const path = require('node:path');

async function dragAndDropFile(page, dropZone, filePath) {
    const bytes = Array.from(fs.readFileSync(filePath));
    const transfer = await page.evaluateHandle(({ bytes, name, type }) => {
        const dt = new DataTransfer();
        dt.items.add(new File([new Uint8Array(bytes)], name, { type }));
        return dt;
    }, { bytes, name: path.basename(filePath), type: filePath.endsWith('.csv') ? 'text/csv' : 'text/plain' });
    try {
        await dropZone.waitFor({ state: 'visible' });
        await dropZone.dispatchEvent('dragenter', { dataTransfer: transfer });
        await dropZone.dispatchEvent('dragover', { dataTransfer: transfer });
        await dropZone.dispatchEvent('drop', { dataTransfer: transfer });
    } finally {
        await transfer.dispose();
    }
}

module.exports = { dragAndDropFile };
