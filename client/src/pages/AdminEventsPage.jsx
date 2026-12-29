import { useState } from 'react';
import { Link } from 'react-router';
import {
  ADMIN_PAGE_SIZE,
  deleteEventAsAdmin,
  EVENT_STATUSES,
  getAdminEvents,
  getEventCounts,
} from '../api/portalApi.js';
import { CreateEventLink } from '../components/CreateEventLink.jsx';
import { DeleteEventDialog } from '../components/DeleteEventDialog.jsx';
import { EventCounts } from '../components/EventCounts.jsx';
import { Icon } from '../components/Icon.jsx';
import { EmptyMessage, ErrorMessage, Loading, SuccessMessage } from '../components/Messages.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { Pagination } from '../components/Pagination.jsx';
import { useEventList } from '../hooks/useEventList.js';
import { useLoad } from '../hooks/useLoad.js';
import { formatPublishTime } from '../utils/time.js';

export function AdminEventsPage() {
  const list = useEventList(getAdminEvents, EVENT_STATUSES);
  const counts = useLoad(getEventCounts);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [success, setSuccess] = useState('');

  async function handleDelete(mode) {
    await deleteEventAsAdmin(eventToDelete.id, mode);
    const how = mode === 'permanent' ? 'permanently' : 'temporarily';
    setSuccess(`"${eventToDelete.title}" was ${how} deleted.`);
    setEventToDelete(null);
    list.reload();
    counts.reload();
  }

  return (
    <>
      <PageHeader title="Manage events">
        <CreateEventLink />
      </PageHeader>
      <div className="page-body">
        <EventCounts counts={counts.response} />
        <SuccessMessage text={success} onChange={setSuccess} floating />
        <StatusTabs current={list.status} />
        <div className="tab-panel">
          {list.loading ? (
            <Loading />
          ) : list.error ? (
            <ErrorMessage error={list.error} onRetry={list.reload} />
          ) : list.events.length === 0 ? (
            <EmptyMessage>No events with this status.</EmptyMessage>
          ) : (
            <>
              <EventTable
                events={list.events}
                firstNumber={(list.page - 1) * ADMIN_PAGE_SIZE + 1}
                onDelete={setEventToDelete}
              />
              <Pagination page={list.page} lastPage={list.lastPage} onChange={list.setPage} />
            </>
          )}
        </div>
      </div>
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

/** Links, because the status lives in the URL. A new status starts at page 1. */
function StatusTabs({ current }) {
  return (
    <nav className="tabs" aria-label="Event status">
      {EVENT_STATUSES.map((status) => (
        <Link
          key={status}
          to={`?status=${status}`}
          aria-current={status === current ? 'page' : undefined}
        >
          {status}
        </Link>
      ))}
    </nav>
  );
}

// data-label shows the column name beside each value on small screens (see styles.css).
function EventTable({ events, firstNumber, onDelete }) {
  return (
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Event name</th>
          <th>User</th>
          <th>Photos</th>
          <th>Publish time</th>
          <th>Status</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        {events.map((event, index) => (
          <tr key={event.id}>
            <td data-label="#">{firstNumber + index}</td>
            <td data-label="Event name">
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
                {event.media.map((photo, photoIndex) => (
                  <img
                    key={photo.id}
                    loading="lazy"
                    src={photo.url}
                    alt={`${event.title}, photo ${photoIndex + 1}`}
                  />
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
                className="icon-button"
                aria-label={`Delete ${event.title}`}
                title="Delete"
                onClick={() => onDelete(event)}
              >
                <Icon name="trash" />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
