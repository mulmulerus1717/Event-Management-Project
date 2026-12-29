/**
 * Turns flat rows ({ id, name, parentId }) into a nested tree in O(n).
 * The first pass indexes every node, so the second finds each parent directly and the
 * order of the rows does not matter. Siblings keep the order of the rows.
 */
export function buildCategoryTree(categories) {
  const nodes = new Map(
    categories.map(({ id, name, parentId }) => [id, { id, name, parentId, children: [] }]),
  );
  const roots = [];

  for (const node of nodes.values()) {
    // The parent is always present: a foreign key guarantees it, and all rows are loaded.
    const siblings = node.parentId === null ? roots : nodes.get(node.parentId).children;
    siblings.push(node);
  }
  return roots;
}
