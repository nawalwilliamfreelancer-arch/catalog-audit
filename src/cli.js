#!/usr/bin/env node
import 'dotenv/config';
import { writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { loadProducts, loadCollections, adminUrl } from './shopify.js';
import { checks } from './checks/index.js';
import { sortIssues, summary, toMarkdown, toCsv } from './report.js';

const { values } = parseArgs({
  options: {
    md: { type: 'boolean', default: false },
    csv: { type: 'boolean', default: false },
    only: { type: 'string' },
  },
});

if (!process.env.SHOP || !process.env.ADMIN_TOKEN) {
  console.error('Set SHOP and ADMIN_TOKEN in .env');
  process.exit(1);
}

const selected = values.only ? values.only.split(',').map((s) => s.trim()) : Object.keys(checks);
const unknown = selected.filter((s) => !checks[s]);
if (unknown.length) {
  console.error(`Unknown check(s): ${unknown.join(', ')}. Available: ${Object.keys(checks).join(', ')}`);
  process.exit(1);
}

console.log('Loading products and collections...');
const [products, collections] = await Promise.all([loadProducts(), loadCollections()]);
const data = { products, collections, link: adminUrl };

const issues = sortIssues(selected.flatMap((name) => checks[name](data)));

console.log(`\n${products.length} products, ${collections.length} collections\n`);
console.table(summary(issues));
for (const i of issues.filter((x) => x.severity === 'high').slice(0, 20)) {
  console.log(`  HIGH  ${i.title}: ${i.detail}`);
}

const date = new Date().toISOString().slice(0, 10);
if (values.md) {
  writeFileSync(`audit-${date}.md`, toMarkdown(process.env.SHOP, issues, { products: products.length, collections: collections.length }));
  console.log(`\nWrote audit-${date}.md`);
}
if (values.csv) {
  writeFileSync(`audit-${date}.csv`, toCsv(issues));
  console.log(`Wrote audit-${date}.csv`);
}
