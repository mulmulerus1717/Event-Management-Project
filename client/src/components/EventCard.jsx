import { formatPublishTime } from '../utils/time.js';

export function EventCard({ event, onDelete }) {
  const [cover, ...others] = event.media;
  return (
    <article className="card">
      <img className="cover" loading="lazy" src={cover.url} alt={`${event.title}, photo 1`} />
      {others.length > 0 && (
        <div className="thumbnails">
          {others.map((photo, index) => (
            <img key={photo.id} loading="lazy" src={photo.url} alt={`${event.title}, photo ${index + 2}`} />
          ))}
        </div>
      )}
      <div className="card-body">
        <span className="badge">{event.category.name}</span>
        <h2>{event.title}</h2>
        <p className="muted">
          <time dateTime={event.publishAtUtc}>{formatPublishTime(event)}</time>
          <br />
          by {event.user.name}
        </p>
        <p className="description">{event.description}</p>
        {onDelete && (
          <button
            type="button"
            className="button button-danger"
            aria-label={`Delete ${event.title}`}
            onClick={onDelete}
          >
            Delete
          </button>
        )}
      </div>
    </article>
  );
}
