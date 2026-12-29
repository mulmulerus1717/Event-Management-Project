import { useState } from 'react';
import { deleteOwnEvent } from '../api/portalApi.js';
import { CreateEventLink } from '../components/CreateEventLink.jsx';
import { DeleteEventDialog } from '../components/DeleteEventDialog.jsx';
import { EventCard } from '../components/EventCard.jsx';
import { EventDetailsDialog } from '../components/EventDetailsDialog.jsx';
import { EmptyMessage, ErrorMessage, SuccessMessage } from '../components/Messages.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { SkeletonCards } from '../components/SkeletonCards.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useInfiniteEvents } from '../hooks/useInfiniteEvents.js';
import { useOnVisible } from '../hooks/useOnVisible.js';

export function EventListPage() {
  const { user } = useAuth();
  const { events, status, error, loadMore, removeEvent } = useInfiniteEvents();
  const endOfListRef = useOnVisible(loadMore, status === 'ready');
  const [openEvent, setOpenEvent] = useState(null);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [success, setSuccess] = useState('');

  async function handleDelete() {
    await deleteOwnEvent(eventToDelete.id);
    setSuccess(`"${eventToDelete.title}" was deleted.`);
    removeEvent(eventToDelete.id);
    setEventToDelete(null);
  }

  return (
    <>
      <PageHeader title="Published events">
        <CreateEventLink />
      </PageHeader>
      <div className="page-body">
        <SuccessMessage text={success} onChange={setSuccess} floating />
        <div className="card-grid">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onOpen={() => setOpenEvent(event)}
              onDelete={event.user.id === user.id ? () => setEventToDelete(event) : undefined}
            />
          ))}
          {status === 'loading' && <SkeletonCards count={events.length === 0 ? 6 : 3} />}
        </div>
        <div ref={endOfListRef} className="list-end">
          <EndOfList status={status} error={error} isEmpty={events.length === 0} onLoadMore={loadMore} />
        </div>
      </div>
      {openEvent && <EventDetailsDialog event={openEvent} onClose={() => setOpenEvent(null)} />}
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

function EndOfList({ status, error, isEmpty, onLoadMore }) {
  if (status === 'error') return <ErrorMessage error={error} onRetry={onLoadMore} />;
  if (status === 'done') {
    return isEmpty ? (
      <EmptyMessage>No events have been published yet.</EmptyMessage>
    ) : (
      <p className="message" role="status">
        You&apos;re all caught up.
      </p>
    );
  }
  // Scrolling loads more by itself; the button is there for keyboards and as a fallback.
  // It stays on the page while loading, so it does not lose the keyboard focus.
  return (
    <button type="button" className="button" aria-disabled={status === 'loading'} onClick={onLoadMore}>
      {status === 'loading' ? 'Loading events…' : 'Load more'}
    </button>
  );
}
