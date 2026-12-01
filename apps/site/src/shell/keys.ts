/**
 * Each item paired with a React key made from its own text, numbered when the same text comes again,
 * so no two keys in a list match and none is the item's place in the list.
 */
export function withKeys<T>(items: readonly T[], text: (item: T) => string): [key: string, item: T][] {
  const seen = new Map<string, number>();
  return items.map((item) => {
    const own = text(item);
    const count = seen.get(own) ?? 0;
    seen.set(own, count + 1);
    return [`${count}:${own}`, item];
  });
}
