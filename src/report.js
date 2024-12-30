const ORDER = { high: 0, medium: 1, low: 2 };

export const sortIssues = (issues) =>
  [...issues].sort((a, b) => ORDER[a.severity] - ORDER[b.severity] || a.check.localeCompare(b.check));

export function summary(issues) {
  const counts = {};
  for (const i of issues) {
    counts[i.check] ??= { high: 0, medium: 0, low: 0 };
    counts[i.check][i.severity]++;
  }
  return counts;
}

export function toMarkdown(shop, issues, stats) {
  const lines = [`# Store audit: ${shop}`, '', `${stats.products} products, ${stats.collections} collections, ${issues.length} issues`, ''];
  lines.push('| Check | High | Medium | Low |', '|---|---|---|---|');
  for (const [check, c] of Object.entries(summary(issues))) {
    lines.push(`| ${check} | ${c.high} | ${c.medium} | ${c.low} |`);
  }
  for (const sev of ['high', 'medium', 'low']) {
    const list = issues.filter((i) => i.severity === sev);
    if (!list.length) continue;
    lines.push('', `## ${sev[0].toUpperCase() + sev.slice(1)} (${list.length})`, '');
    for (const i of list) lines.push(`- **${i.title.replace(/\|/g, '/')}** (${i.check}): ${i.detail} [edit](${i.url})`);
  }
  return lines.join('\n') + '\n';
}

const cell = (v) => {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCsv(issues) {
  const cols = ['severity', 'check', 'title', 'detail', 'url'];
  return [cols.join(','), ...issues.map((i) => cols.map((c) => cell(i[c])).join(','))].join('\n') + '\n';
}
