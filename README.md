# Shopify Store Audit

A read-only check I run when I start work on a store. It goes through products and collections and lists the small problems that add up: images without alt text, missing SEO titles, products with no price, collections with nothing in them.

It never writes anything to the store.

## Usage

```bash
npm install
cp .env.example .env
node src/cli.js                 # summary in the terminal
node src/cli.js --md            # also writes audit-<date>.md
node src/cli.js --csv           # also writes audit-<date>.csv, one row per issue
node src/cli.js --only alt,seo  # run some checks only
```

Token scopes: `read_products`. That's all it needs.

## Checks

| Id | Looks for |
|---|---|
| `alt` | Product images with empty alt text |
| `seo` | Missing SEO title or description, titles over 70 or descriptions over 160 characters |
| `price` | Active variants priced at 0, or compare-at price lower than price |
| `sku` | Variants with no SKU, and SKUs used on more than one variant |
| `content` | Active products with no images or a description shorter than 50 characters |
| `collections` | Collections with no products |
| `drafts` | Draft products older than 90 days |

Every issue has a severity (`high`, `medium`, `low`) and an admin link, so the CSV can go straight to whoever fixes it.

## Adding a check

A check is a function in `src/checks/` that gets the loaded data and returns a list of issues:

```js
export default function myCheck({ products, collections }) {
  return [{ check: 'my-check', severity: 'low', title: 'Something', detail: '...', url: '...' }];
}
```

Register it in `src/checks/index.js`.

## License

MIT
