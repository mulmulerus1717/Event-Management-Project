import { formatPublishTime } from '../utils/time.js';
import { Dialog } from './Dialog.jsx';

export function EventDetailsDialog({ event, onClose }) {
  return (
    <Dialog title={event.title} wide onClose={onClose}>
      <p className="muted">
        <span className="category">{event.category.name}</span>
        <br />
        <time dateTime={event.publishAtUtc}>{formatPublishTime(event)}</time>, by {event.user.name}
      </p>
      <p className="full-description">{event.description}</p>
      <div className="gallery">
        {event.media.map((photo, index) => (
          <img
            key={photo.id}
            loading="lazy"
            src={photo.url}
            alt={`${event.title}, photo ${index + 1} of ${event.media.length}`}
          />
        ))}
      </div>
    </Dialog>
  );
}
