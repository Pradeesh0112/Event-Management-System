import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/events')
      .then(({ data }) => setEvents(data.events))
      .catch(() => setError('Failed to load events.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-slate-500">Loading events...</p>;
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Upcoming Events</h1>
      </div>

      {events.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-slate-500">No events yet. Create the first one!</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {events.map((event) => (
            <Link
              key={event.id}
              to={`/events/${event.id}`}
              className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
            >
              <h2 className="text-lg font-semibold text-slate-900">{event.title}</h2>
              <p className="mt-1 text-sm text-slate-500">{formatDate(event.event_date)}</p>
              {event.location && (
                <p className="mt-1 text-sm text-slate-500">{event.location}</p>
              )}
              <p className="mt-3 text-sm text-indigo-600">
                {event.registration_count} / {event.capacity} registered
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
