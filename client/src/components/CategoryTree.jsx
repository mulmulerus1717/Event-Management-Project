import { useId, useState } from 'react';

export function CategoryTree({ categories, onAddChild }) {
  return (
    <ul className="tree">
      {categories.map((category) => (
        <CategoryNode key={category.id} category={category} onAddChild={onAddChild} />
      ))}
    </ul>
  );
}

/** Renders a CategoryTree for its children, so any depth works. */
function CategoryNode({ category, onAddChild }) {
  const [isOpen, setIsOpen] = useState(true);
  const childrenId = useId();
  const hasChildren = category.children.length > 0;

  function handleAddChild() {
    // Otherwise the new category would be added out of sight.
    setIsOpen(true);
    onAddChild(category);
  }

  return (
    <li>
      <div className="tree-row">
        {hasChildren ? (
          <button
            type="button"
            className="tree-toggle"
            aria-expanded={isOpen}
            aria-controls={childrenId}
            aria-label={`Children of ${category.name}`}
            onClick={() => setIsOpen(!isOpen)}
          />
        ) : (
          <span className="tree-leaf" />
        )}
        <span className="tree-name">{category.name}</span>
        <button
          type="button"
          className="button button-small"
          aria-label={`Add child to ${category.name}`}
          onClick={handleAddChild}
        >
          Add child
        </button>
      </div>
      {hasChildren && (
        <div id={childrenId} hidden={!isOpen}>
          <CategoryTree categories={category.children} onAddChild={onAddChild} />
        </div>
      )}
    </li>
  );
}
