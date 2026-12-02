/**
 * One-off helper: generate menu-prices-demo-1kd.csv from scripts/menu-import.map.json.
 *
 * Per the owner's request ("give every element 1 KD"), every item gets a
 * temporary placeholder price of 1.000 KD. English names and descriptions are
 * deliberately left empty - never invented. The real menu-prices-template.csv
 * is NOT modified by this script.
 */
import { readFile, writeFile } from 'node:fs/promises';

const mapPath = 'scripts/menu-import.map.json';
const outPath = 'menu-prices-demo-1kd.csv';

const map = JSON.parse(await readFile(mapPath, 'utf8'));

const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;

const lines = ['section,item,price,name_en,description_ar,description_en'];
for (const entry of map) {
  lines.push([
    escape(entry.section),
    escape(entry.nameAr),
    escape('1.000'),
    escape(''),
    escape(''),
    escape(''),
  ].join(','));
}

await writeFile(outPath, lines.join('\r\n') + '\r\n', 'utf8');
console.log(`Wrote ${outPath} with ${map.length} rows @ 1.000 KD`);
