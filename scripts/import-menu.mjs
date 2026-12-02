/**
 * Generate the PRODUCTS array in src/data/menu.ts from:
 *   - scripts/menu-import.map.json (section, sourceFile, slug, nameAr, category)
 *   - a prices CSV with: section,item,price,name_en,description_ar,description_en
 *
 * Usage:
 *   node scripts/import-menu.mjs path/to/prices.csv
 *   node scripts/import-menu.mjs path/to/prices.csv --dry-run
 *
 * The script refuses to write menu.ts if any item has a missing or invalid
 * price. It never invents a price, English name or description.
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mapPath = path.join(projectRoot, 'scripts/menu-import.map.json');
const menuPath = path.join(projectRoot, 'src/data/menu.ts');
const dryRun = process.argv.includes('--dry-run');
const csvArg = process.argv.slice(2).find((arg) => !arg.startsWith('--'));

if (!csvArg) {
  console.error('Usage: node scripts/import-menu.mjs <prices.csv> [--dry-run]');
  process.exit(1);
}

const csvPath = path.resolve(process.cwd(), csvArg);

function normalize(value) {
  return String(value ?? '')
    .replace(/^\uFEFF/, '')
    .replace(/\.(jpe?g|png|webp|avif)$/i, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/&/g, ' و ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

const sectionAliases = {
  'breakfast-sandwiches': [
    'breakfast-sandwiches',
    'Breakfast & Sandwiches',
    'Breakfast and Sandwiches',
    'الفطور والساندوتش',
    'فطور وساندوتشات',
  ],
  'pasta-salads': [
    'pasta-salads',
    'Pasta & Salads',
    'Pasta and Salads',
    'Pasta Salad',
    'باستا سلطه',
    'باستا وسلطات',
  ],
  'pistachio-signature': [
    'pistachio-signature',
    'Pistachio Signature',
    'بيستاشيو سجنتشر',
  ],
  'gathering-sweets': [
    'gathering-sweets',
    'Gathering Sweets',
    'Sweets for Gatherings',
    'حلوالجمعات',
    'حلو الجمعات',
  ],
  'mini-menu': [
    'mini-menu',
    'Mini Menu',
    'قائمة الميني',
  ],
  'crepes-waffles': [
    'crepes-waffles',
    'Crepes & Waffles',
    'Crepes and Waffles',
    'Crepe Waffle',
    'كريب وافل',
  ],
  cakes: ['cakes', 'cake', 'Cakes', 'كيك'],
  'cold-drinks': [
    'cold-drinks',
    'Cold Drinks',
    'مشروبات بارده',
    'مشروبات باردة',
  ],
  'hot-drinks': [
    'hot-drinks',
    'Hot Drinks',
    'مشروبات ساخنه',
    'مشروبات ساخنة',
  ],
};

const normalizedAliases = Object.fromEntries(
  Object.entries(sectionAliases).map(([section, aliases]) => [
    section,
    new Set(aliases.map(normalize)),
  ]),
);

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];

    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (char !== '\r') {
      field += char;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((cells) => cells.some((cell) => cell.trim() !== ''));
}

function tsString(value) {
  return `'${String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r?\n/g, ' ')}'`;
}

function renderProduct(entry, row, price) {
  const nameEn = row.name_en.trim();
  const nameAr = entry.nameAr;
  const altEn = `Photo of ${nameEn || nameAr}`;
  const altAr = `صورة لـ ${nameAr}`;

  return `  {
    id: ${tsString(entry.slug)},
    name: {
      en: ${tsString(nameEn)},
      ar: ${tsString(nameAr)},
    },
    description: {
      en: ${tsString(row.description_en.trim())},
      ar: ${tsString(row.description_ar.trim())},
    },
    price: ${price},
    category: ${tsString(entry.category)},
    imageBase: ${tsString(`/images/products/${entry.slug}`)},
    imageAlt: {
      en: ${tsString(altEn)},
      ar: ${tsString(altAr)},
    },
  },`;
}

const map = JSON.parse(await readFile(mapPath, 'utf8'));
const csv = parseCsv((await readFile(csvPath, 'utf8')).replace(/^\uFEFF/, ''));
const header = csv.shift().map((cell) => cell.trim().toLowerCase());
const requiredColumns = ['section', 'item', 'price', 'name_en', 'description_ar', 'description_en'];
const columnIndex = Object.fromEntries(requiredColumns.map((name) => [name, header.indexOf(name)]));

for (const name of requiredColumns) {
  if (columnIndex[name] === -1) {
    console.error(`Missing CSV column: ${name}`);
    console.error(`Header found: ${header.join(',')}`);
    process.exit(1);
  }
}

const rows = csv.map((cells, index) => ({
  line: index + 2,
  section: cells[columnIndex.section]?.trim() ?? '',
  item: cells[columnIndex.item]?.trim() ?? '',
  price: cells[columnIndex.price]?.trim() ?? '',
  name_en: cells[columnIndex.name_en]?.trim() ?? '',
  description_ar: cells[columnIndex.description_ar]?.trim() ?? '',
  description_en: cells[columnIndex.description_en]?.trim() ?? '',
}));

const rowsByItem = new Map();
for (const row of rows) {
  const key = normalize(row.item);
  rowsByItem.set(key, [...(rowsByItem.get(key) ?? []), row]);
}

const missing = [];
const invalidPrices = [];
const missingEnglishNames = [];
const missingDescriptions = [];
const unmatchedRows = new Set(rows);
const duplicateRows = [];
const sectionWarnings = [];
const priced = [];

for (const entry of map) {
  const itemKey = normalize(entry.nameAr);
  const candidates = rowsByItem.get(itemKey) ?? [];
  let matches = candidates.length === 1
    ? candidates
    : candidates.filter((row) => normalizedAliases[entry.section]?.has(normalize(row.section)));

  if (matches.length === 0) {
    missing.push(`${entry.section}/${entry.nameAr}`);
    continue;
  }

  if (matches.length > 1) {
    duplicateRows.push(`${entry.section}/${entry.nameAr} (${matches.map((row) => `line ${row.line}`).join(', ')})`);
    continue;
  }

  const row = matches[0];
  unmatchedRows.delete(row);

  if (!normalizedAliases[entry.section]?.has(normalize(row.section))) {
    sectionWarnings.push(`${entry.section}/${entry.nameAr}: CSV section "${row.section}"`);
  }

  if (!row.price || !/^\d+(\.\d{1,3})?$/.test(row.price) || Number(row.price) <= 0) {
    invalidPrices.push(`${entry.section}/${entry.nameAr}: "${row.price}"`);
    continue;
  }

  const price = Number(row.price);
  if (!Number.isFinite(price)) {
    invalidPrices.push(`${entry.section}/${entry.nameAr}: "${row.price}"`);
    continue;
  }

  if (!row.name_en) missingEnglishNames.push(`${entry.section}/${entry.nameAr}`);
  if (!row.description_ar && !row.description_en) {
    missingDescriptions.push(`${entry.section}/${entry.nameAr}`);
  }

  priced.push({ entry, row, price });
}

if (missing.length || invalidPrices.length || duplicateRows.length || priced.length !== map.length) {
  if (missing.length) {
    console.error(`\nMissing price/item rows (${missing.length}):`);
    for (const item of missing) console.error(`  - ${item}`);
  }
  if (invalidPrices.length) {
    console.error(`\nMissing or invalid prices (${invalidPrices.length}):`);
    for (const item of invalidPrices) console.error(`  - ${item}`);
  }
  if (duplicateRows.length) {
    console.error(`\nDuplicate CSV rows (${duplicateRows.length}):`);
    for (const item of duplicateRows) console.error(`  - ${item}`);
  }
  if (priced.length !== map.length) {
    console.error(`\nRefusing to write menu.ts: only ${priced.length}/${map.length} items have a valid price.`);
  }
  process.exitCode = 1;
} else {
  const eol = (await readFile(menuPath, 'utf8')).includes('\r\n') ? '\r\n' : '\n';
  const products = priced.map(({ entry, row, price }) => renderProduct(entry, row, price));
  const block = products.join(eol);

  const menu = await readFile(menuPath, 'utf8');
  const startMarker = 'export const PRODUCTS: readonly Product[] = [';
  const start = menu.indexOf(startMarker);
  if (start === -1) {
    console.error(`Could not find PRODUCTS marker in ${menuPath}`);
    process.exit(1);
  }
  const end = menu.indexOf(`${eol}];`, start);
  if (end === -1) {
    console.error(`Could not find the end of PRODUCTS in ${menuPath}`);
    process.exit(1);
  }

  const prefix = menu.slice(0, start + startMarker.length);
  const suffix = menu.slice(end);
  const updated = `${prefix}${eol}${block}${suffix}`;

  if (dryRun) {
    console.log(updated.slice(start, start + 1200));
    console.log(`\n[dry-run] Would write ${priced.length} products to ${menuPath}`);
  } else {
    await writeFile(menuPath, updated, 'utf8');
    console.log(`Wrote ${priced.length} products to ${menuPath}`);
  }

  if (missingEnglishNames.length) {
    console.warn(`\nMissing name_en (${missingEnglishNames.length}); leaving en empty and listing for review:`);
    for (const item of missingEnglishNames) console.warn(`  - ${item}`);
  }
  if (missingDescriptions.length) {
    console.warn(`\nMissing descriptions (${missingDescriptions.length}); leaving them empty:`);
    for (const item of missingDescriptions) console.warn(`  - ${item}`);
  }
  if (sectionWarnings.length) {
    console.warn(`\nSection label differences (${sectionWarnings.length}) — matched by item name:`);
    for (const item of sectionWarnings) console.warn(`  - ${item}`);
  }
  if (unmatchedRows.size) {
    console.warn(`\nCSV rows with no matching image (${unmatchedRows.size}):`);
    for (const row of unmatchedRows) console.warn(`  - line ${row.line}: ${row.section} / ${row.item}`);
  }
}

if (dryRun && priced.length === map.length) {
  console.log('\nDry run complete; src/data/menu.ts was not modified.');
}
