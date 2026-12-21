// Insert at the destination's original position, shifting the cards in between.
export function moveToTarget<T>(items: T[], source: T, target: T): T[] {
  const from = items.indexOf(source);
  const to = items.indexOf(target);
  if (from < 0 || to < 0 || from === to) return items;
  const next = [...items];
  next.splice(from, 1);
  next.splice(to, 0, source);
  return next;
}
