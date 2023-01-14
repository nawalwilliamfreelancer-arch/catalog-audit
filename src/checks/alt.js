export default function alt({ products, link }) {
  const issues = [];
  for (const p of products) {
    const images = p.media.nodes.filter((m) => m.image);
    const missing = images.filter((m) => !m.alt || !m.alt.trim());
    if (missing.length) {
      issues.push({
        check: 'alt',
        severity: p.status === 'ACTIVE' ? 'medium' : 'low',
        title: p.title,
        detail: `${missing.length} of ${images.length} image(s) have no alt text`,
        url: link(p.id),
      });
    }
  }
  return issues;
}
