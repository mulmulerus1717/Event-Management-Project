import { useState } from 'react';
import { deleteOwnEvent, getEvents } from '../api/portalApi.js';
import { DeleteEventDialog } from '../components/DeleteEventDialog.jsx';
import { EventCard } from '../components/EventCard.jsx';
import { EmptyMessage, ErrorMessage, Loading, SuccessMessage } from '../components/Messages.jsx';
import { Pagination } from '../components/Pagination.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useEventList } from '../hooks/useEventList.js';

export function EventListPage() {
  const { user } = useAuth();
  const { events, page, lastPage, error, loading, reload, setPage } = useEventList(getEvents);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [success, setSuccess] = useState('');

  async function handleDelete() {
    await deleteOwnEvent(eventToDelete.id);
    setSuccess(`"${eventToDelete.title}" was deleted.`);
    setEventToDelete(null);
    reload();
  }

  return (
    <>
      <h1>Published events</h1>
      <SuccessMessage text={success} />
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage error={error} onRetry={reload} />
      ) : events.length === 0 ? (
        <EmptyMessage>No events have been published yet.</EmptyMessage>
      ) : (
        <>
          <div className="card-grid">
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onDelete={event.user.id === user.id ? () => setEventToDelete(event) : undefined}
              />
            ))}
          </div>
          <Pagination page={page} lastPage={lastPage} onChange={setPage} />
        </>
      )}
      {eventToDelete && (
        <DeleteEventDialog
          event={eventToDelete}
          onDelete={handleDelete}
          onClose={() => setEventToDelete(null)}
        />
      )}
    </>
  );
}
