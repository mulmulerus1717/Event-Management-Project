import { useState } from 'react';
import { deleteEventAsAdmin, getAdminEvents } from '../api/portalApi.js';
import { DeleteEventDialog } from '../components/DeleteEventDialog.jsx';
import { FormField } from '../components/FormField.jsx';
import { EmptyMessage, ErrorMessage, Loading, SuccessMessage } from '../components/Messages.jsx';
import { Pagination } from '../components/Pagination.jsx';
import { useEventList } from '../hooks/useEventList.js';
import { formatPublishTime } from '../utils/time.js';

const STATUSES = ['all', 'published', 'unpublished', 'deleted'];

export function AdminEventsPage() {
  const list = useEventList(getAdminEvents, STATUSES);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [success, setSuccess] = useState('');

  async function handleDelete(mode) {
    await deleteEventAsAdmin(eventToDelete.id, mode);
    const how = mode === 'permanent' ? 'permanently' : 'temporarily';
    setSuccess(`"${eventToDelete.title}" was ${how} deleted.`);
    setEventToDelete(null);
    list.reload();
  }

  return (
    <>
      <h1>Manage events</h1>
      <div className="filter">
        <FormField label="Status">
          {(field) => (
            <select {...field} value={list.status} onChange={(e) => list.setStatus(e.target.value)}>
              {STATUSES.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          )}
        </FormField>
      </div>
      <SuccessMessage text={success} onChange={setSuccess} floating />
      {list.loading ? (
        <Loading />
      ) : list.error ? (
        <ErrorMessage error={list.error} onRetry={list.reload} />
      ) : list.events.length === 0 ? (
        <EmptyMessage>No events with this status.</EmptyMessage>
      ) : (
        <>
          <p className="muted">{list.total} event(s)</p>
          <EventTable events={list.events} onDelete={setEventToDelete} />
          <Pagination page={list.page} lastPage={list.lastPage} onChange={list.setPage} />
        </>
      )}
      {eventToDelete && (
        <DeleteEventDialog
          askMode
          event={eventToDelete}
          onDelete={handleDelete}
          onClose={() => setEventToDelete(null)}
        />
      )}
    </>
  );
}

// data-label shows the column name beside each value on small screens (see styles.css).
function EventTable({ events, onDelete }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Event</th>
          <th>User</th>
          <th>Photos</th>
          <th>Publish time</th>
          <th>Status</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        {events.map((event) => (
          <tr key={event.id}>
            <td data-label="Event">
              <div>
                <strong>{event.title}</strong>
                <br />
                <span className="muted">{event.category.name}</span>
              </div>
            </td>
            <td data-label="User">
              <div>
                {event.user.name}
                <br />
                <span className="muted">{event.user.username}</span>
              </div>
            </td>
            <td data-label="Photos">
              <div className="thumbnails">
                {event.media.map((photo, index) => (
                  <img key={photo.id} loading="lazy" src={photo.url} alt={`${event.title}, photo ${index + 1}`} />
                ))}
              </div>
            </td>
            <td data-label="Publish time">
              <time dateTime={event.publishAtUtc}>{formatPublishTime(event)}</time>
            </td>
            <td data-label="Status">
              <span className={`badge badge-${event.status}`}>{event.status}</span>
            </td>
            <td data-label="Action">
              <button
                type="button"
                className="button button-small button-danger"
                aria-label={`Delete ${event.title}`}
                onClick={() => onDelete(event)}
              >
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
