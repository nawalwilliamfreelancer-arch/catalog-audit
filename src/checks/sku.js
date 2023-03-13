export default function sku({ products, link }) {
  const issues = [];
  const seen = new Map();

  for (const p of products) {
    for (const v of p.variants.nodes) {
      const name = v.title === 'Default Title' ? p.title : `${p.title} / ${v.title}`;
      const code = (v.sku || '').trim();
      if (!code) {
        issues.push({ check: 'sku', severity: 'low', title: name, detail: 'no SKU', url: link(p.id) });
        continue;
      }
      if (!seen.has(code)) seen.set(code, []);
      seen.get(code).push({ name, url: link(p.id) });
    }
  }

  for (const [code, list] of seen) {
    if (list.length > 1) {
      issues.push({
        check: 'sku',
        severity: 'medium',
        title: `SKU ${code}`,
        detail: `used on ${list.length} variants: ${list.map((l) => l.name).join(', ')}`,
        url: list[0].url,
      });
    }
  }
  return issues;
}
