export type Topic = { id: string; parent_id: string | null; profile_id: string | null; name: string; name_ar: string | null; position: number };

export const topicName = (t: Topic, locale: string) => (locale === 'ar' && t.name_ar) || t.name;
export const childrenOf = (all: Topic[], parent: string | null) =>
  all.filter((t) => t.parent_id === parent).sort((a, b) => a.position - b.position || a.name.localeCompare(b.name));

/** From the top-level topic down to the given one; empty when it doesn't exist. */
export function pathTo(all: Topic[], id: string): Topic[] {
  const byId = new Map(all.map((t) => [t.id, t]));
  const path: Topic[] = [];
  for (let t = byId.get(id); t && !path.includes(t); t = t.parent_id ? byId.get(t.parent_id) : undefined) path.unshift(t);
  return path;
}
