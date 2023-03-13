export default function collections({ collections, link }) {
  return collections
    .filter((c) => (c.productsCount?.count ?? 0) === 0)
    .map((c) => ({
      check: 'collections',
      severity: 'medium',
      title: c.title,
      detail: 'collection has no products (shows an empty page if it is linked anywhere)',
      url: link(c.id),
    }));
}
