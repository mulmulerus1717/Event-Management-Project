/** Nested tree -> flat list with readable paths, e.g. "Music › Concerts › Rock". */
export function flattenCategories(tree, parentPath = '') {
  return tree.flatMap(({ id, name, children }) => {
    const path = parentPath ? `${parentPath} › ${name}` : name;
    return [{ id, path }, ...flattenCategories(children, path)];
  });
}
