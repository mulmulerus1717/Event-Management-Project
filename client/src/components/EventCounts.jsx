const CARDS = [
  { status: 'all', label: 'Total events' },
  { status: 'published', label: 'Published' },
  { status: 'unpublished', label: 'Unpublished' },
  { status: 'deleted', label: 'Deleted' },
];

/** "counts" is undefined until loaded; the dash keeps the cards from changing size. */
export function EventCounts({ counts }) {
  return (
    <dl className="counts">
      {CARDS.map(({ status, label }) => (
        <div key={status} className={`count count-${status}`}>
          <dt>{label}</dt>
          <dd>{counts?.[status] ?? '–'}</dd>
        </div>
      ))}
    </dl>
  );
}
