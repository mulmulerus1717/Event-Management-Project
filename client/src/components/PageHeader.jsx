/** White bar with the page title. "children" is the main action of the page, if any. */
export function PageHeader({ title, children }) {
  return (
    <div className="page-header">
      <h1>{title}</h1>
      {children}
    </div>
  );
}
