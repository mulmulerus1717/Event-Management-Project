/** Grey placeholders with the shape of an EventCard. Screen readers skip them. */
export function SkeletonCards({ count }) {
  return Array.from({ length: count }, (_, index) => (
    <div key={index} className="card skeleton" aria-hidden="true">
      <div className="cover" />
      <div className="card-body">
        <div className="skeleton-line skeleton-short" />
        <div className="skeleton-line" />
        <div className="skeleton-line" />
      </div>
    </div>
  ));
}
