const DAY = 24 * 60 * 60 * 1000;

export default function drafts({ products, link, now = Date.now() }) {
  return products
    .filter((p) => p.status === 'DRAFT' && now - new Date(p.updatedAt).getTime() > 90 * DAY)
    .map((p) => ({
      check: 'drafts',
      severity: 'low',
      title: p.title,
      detail: `draft, not touched for ${Math.floor((now - new Date(p.updatedAt).getTime()) / DAY)} days`,
      url: link(p.id),
    }));
}
