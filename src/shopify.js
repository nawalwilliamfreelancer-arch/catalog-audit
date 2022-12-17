const { SHOP, ADMIN_TOKEN, API_VERSION = '2025-07' } = process.env;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function gql(query, variables) {
  for (let i = 0; i < 5; i++) {
    const res = await fetch(`https://${SHOP}/admin/api/${API_VERSION}/graphql.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': ADMIN_TOKEN },
      body: JSON.stringify({ query, variables }),
    });
    const body = await res.json();
    if (body.errors?.some((e) => e.extensions?.code === 'THROTTLED')) {
      await sleep(2000);
      continue;
    }
    if (body.errors) throw new Error(JSON.stringify(body.errors));
    return body.data;
  }
  throw new Error('Throttled too many times');
}

async function all(query, key) {
  const out = [];
  let cursor = null;
  do {
    const data = await gql(query, { cursor });
    out.push(...data[key].nodes);
    cursor = data[key].pageInfo.hasNextPage ? data[key].pageInfo.endCursor : null;
  } while (cursor);
  return out;
}

export function loadProducts() {
  return all(
    `query ($cursor: String) {
      products(first: 50, after: $cursor) {
        pageInfo { hasNextPage endCursor }
        nodes {
          id title handle status createdAt updatedAt
          descriptionHtml
          seo { title description }
          media(first: 20) { nodes { ... on MediaImage { id alt image { url } } } }
          variants(first: 100) { nodes { id title sku price compareAtPrice } }
        }
      }
    }`,
    'products'
  );
}

export function loadCollections() {
  return all(
    `query ($cursor: String) {
      collections(first: 100, after: $cursor) {
        pageInfo { hasNextPage endCursor }
        nodes { id title handle productsCount { count } }
      }
    }`,
    'collections'
  );
}

export const adminUrl = (gid) => {
  const [, type, id] = gid.match(/gid:\/\/shopify\/(\w+)\/(\d+)/) || [];
  const path = { Product: 'products', Collection: 'collections' }[type];
  return path ? `https://${SHOP}/admin/${path}/${id}` : '';
};
