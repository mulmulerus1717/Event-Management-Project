import { formatPublishTime } from '../utils/time.js';

/** The title is a real button. CSS stretches it over the card, so a click anywhere opens it. */
export function EventCard({ event, onOpen, onDelete }) {
  const photoCount = event.media.length;
  return (
    <article className="card">
      <div className="cover">
        {/* Empty alt: the title next to it already names the event. */}
        <img loading="lazy" src={event.media[0].url} alt="" />
        <span className="photo-count">{photoCount === 1 ? '1 photo' : `${photoCount} photos`}</span>
      </div>
      <div className="card-body">
        <span className="category">{event.category.name}</span>
        <h2>
          <button type="button" className="card-title" onClick={onOpen}>
            {event.title}
          </button>
        </h2>
        <p className="card-description">{event.description}</p>
        <div className="card-footer">
          <p className="muted">
            <time dateTime={event.publishAtUtc}>{formatPublishTime(event)}</time>
            <br />
            by {event.user.name}
          </p>
          {onDelete && (
            <button
              type="button"
              className="button button-small button-danger"
              aria-label={`Delete ${event.title}`}
              onClick={onDelete}
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
