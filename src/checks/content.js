const textLength = (html = '') => html.replace(/<[^>]*>/g, ' ').replace(/&\w+;/g, ' ').replace(/\s+/g, ' ').trim().length;

export default function content({ products, link }) {
  const issues = [];
  for (const p of products) {
    if (p.status !== 'ACTIVE') continue;
    const images = p.media.nodes.filter((m) => m.image).length;
    if (!images) {
      issues.push({ check: 'content', severity: 'high', title: p.title, detail: 'active product has no images', url: link(p.id) });
    }
    const len = textLength(p.descriptionHtml);
    if (len < 50) {
      issues.push({
        check: 'content',
        severity: 'medium',
        title: p.title,
        detail: len ? `description is only ${len} characters` : 'no description',
        url: link(p.id),
      });
    }
  }
  return issues;
}

export { textLength };
