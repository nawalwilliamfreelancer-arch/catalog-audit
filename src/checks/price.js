export default function price({ products, link }) {
  const issues = [];
  for (const p of products) {
    if (p.status !== 'ACTIVE') continue;
    for (const v of p.variants.nodes) {
      const name = v.title === 'Default Title' ? p.title : `${p.title} / ${v.title}`;
      const amount = Number(v.price);
      const compare = v.compareAtPrice === null ? null : Number(v.compareAtPrice);

      if (amount === 0) {
        issues.push({ check: 'price', severity: 'high', title: name, detail: 'price is 0', url: link(p.id) });
      }
      if (compare !== null && compare > 0 && compare < amount) {
        issues.push({
          check: 'price',
          severity: 'medium',
          title: name,
          detail: `compare-at ${compare} is lower than price ${amount}, no sale badge will show`,
          url: link(p.id),
        });
      }
    }
  }
  return issues;
}
