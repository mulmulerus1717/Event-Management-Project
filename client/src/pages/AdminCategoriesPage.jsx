import { useState } from 'react';
import { getCategories } from '../api/portalApi.js';
import { AddCategoryDialog } from '../components/AddCategoryDialog.jsx';
import { CategoryTree } from '../components/CategoryTree.jsx';
import { EmptyMessage, ErrorMessage, Loading, SuccessMessage } from '../components/Messages.jsx';
import { useLoad } from '../hooks/useLoad.js';

export function AdminCategoriesPage() {
  const { response, error, loading, reload } = useLoad(getCategories);
  // null = dialog closed, { parent: null } = new root category
  const [adding, setAdding] = useState(null);
  const [success, setSuccess] = useState('');

  function handleCreated(category) {
    setSuccess(`"${category.name}" was added.`);
    setAdding(null);
    reload();
  }

  const tree = response?.data;
  return (
    <div className="medium">
      <div className="page-title">
        <h1>Categories</h1>
        <button
          type="button"
          className="button button-primary"
          onClick={() => setAdding({ parent: null })}
        >
          Add root category
        </button>
      </div>
      <SuccessMessage text={success} onChange={setSuccess} floating />
      {/* Keep the old tree while reloading, so the page does not jump. */}
      {!tree && loading && <Loading />}
      {error && <ErrorMessage error={error} onRetry={reload} />}
      {tree?.length === 0 && <EmptyMessage>No categories yet. Add the first one.</EmptyMessage>}
      {tree?.length > 0 && (
        <div className="panel">
          <CategoryTree categories={tree} onAddChild={(parent) => setAdding({ parent })} />
        </div>
      )}
      {adding && (
        <AddCategoryDialog
          parent={adding.parent}
          onCreated={handleCreated}
          onClose={() => setAdding(null)}
        />
      )}
    </div>
  );
}
