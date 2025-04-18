import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checks } from '../src/checks/index.js';
import { textLength } from '../src/checks/content.js';
import { sortIssues, toCsv } from '../src/report.js';

const link = (id) => `url:${id}`;

const product = (over = {}) => ({
  id: 'gid://shopify/Product/1',
  title: 'Linen Shirt',
  status: 'ACTIVE',
  updatedAt: new Date().toISOString(),
  descriptionHtml: '<p>A loose linen shirt that keeps cool in summer, with a relaxed fit.</p>',
  seo: { title: 'Linen Shirt', description: 'Breathable linen shirt.' },
  media: { nodes: [{ id: 'm1', alt: 'Front', image: { url: 'x' } }] },
  variants: { nodes: [{ id: 'v1', title: 'Default Title', sku: 'LS-1', price: '40.00', compareAtPrice: null }] },
  ...over,
});

test('clean product has no issues', () => {
  const data = { products: [product()], collections: [], link };
  for (const [name, fn] of Object.entries(checks)) {
    assert.deepEqual(fn(data), [], name);
  }
});

test('alt text', () => {
  const p = product({ media: { nodes: [{ alt: '', image: {} }, { alt: 'ok', image: {} }] } });
  const [issue] = checks.alt({ products: [p], link });
  assert.match(issue.detail, /1 of 2/);
});

test('zero price and inverted compare-at', () => {
  const p = product({
    variants: { nodes: [
      { title: 'S', sku: 'a', price: '0.00', compareAtPrice: null },
      { title: 'M', sku: 'b', price: '50.00', compareAtPrice: '40.00' },
    ] },
  });
  const issues = checks.price({ products: [p], link });
  assert.equal(issues.length, 2);
  assert.equal(issues[0].severity, 'high');
});

test('duplicate skus across products', () => {
  const issues = checks.sku({ products: [product(), product({ id: 'gid://shopify/Product/2', title: 'Other' })], link });
  assert.equal(issues.length, 1);
  assert.match(issues[0].detail, /2 variants/);
});

test('old drafts', () => {
  const old = product({ status: 'DRAFT', updatedAt: '2020-01-01T00:00:00Z' });
  assert.equal(checks.drafts({ products: [old], link }).length, 1);
});

test('empty collections', () => {
  const cols = [
    { id: 'gid://shopify/Collection/1', title: 'Empty', productsCount: { count: 0 } },
    { id: 'gid://shopify/Collection/2', title: 'Full', productsCount: { count: 4 } },
  ];
  assert.equal(checks.collections({ collections: cols, link }).length, 1);
});

test('helpers', () => {
  assert.equal(textLength('<p>Hi&nbsp;there</p>'), 8);
  const sorted = sortIssues([{ severity: 'low', check: 'a' }, { severity: 'high', check: 'b' }]);
  assert.equal(sorted[0].severity, 'high');
  assert.match(toCsv([{ severity: 'low', check: 'x', title: 'a, b', detail: '', url: '' }]), /"a, b"/);
});
