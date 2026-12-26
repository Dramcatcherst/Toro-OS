const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function portalQuickSearch<T>(items: readonly T[], query: string, label: (item: T) => string, limit = 8): T[] {
  const terms = normalize(query.slice(0, 100)).trim().split(/\s+/).filter(Boolean);
  if (!terms.length || !Number.isSafeInteger(limit) || limit <= 0) return [];
  return items.filter(item => {
    const text = normalize(label(item));
    return terms.every(term => text.includes(term));
  }).slice(0, limit);
}
