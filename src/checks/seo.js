export default function seo({ products, link }) {
  const issues = [];
  for (const p of products) {
    if (p.status !== 'ACTIVE') continue;
    const problems = [];
    const title = p.seo?.title?.trim();
    const desc = p.seo?.description?.trim();

    if (!title) problems.push('no SEO title (Shopify falls back to the product title)');
    else if (title.length > 70) problems.push(`SEO title is ${title.length} chars`);

    if (!desc) problems.push('no meta description');
    else if (desc.length > 160) problems.push(`meta description is ${desc.length} chars`);

    if (problems.length) {
      issues.push({
        check: 'seo',
        severity: desc ? 'low' : 'medium',
        title: p.title,
        detail: problems.join('; '),
        url: link(p.id),
      });
    }
  }
  return issues;
}
