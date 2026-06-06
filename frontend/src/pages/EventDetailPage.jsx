import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString(undefined, {
    dateStyle: 'full',
    timeStyle: 'short',
  });
}

export default function EventDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const loadEvent = () => {
    api
      .get(`/events/${id}`)
      .then(({ data }) => setEvent(data.event))
      .catch(() => setError('Event not found.'))
      .finally(() => setLoading(false));
  };

  useEffect(loadEvent, [id]);

  const handleRegister = async () => {
    setActionMsg('');
    try {
      await api.post(`/events/${id}/register`);
      setActionMsg('Registered successfully!');
      loadEvent();
    } catch (err) {
      setActionMsg(err.response?.data?.error || 'Registration failed.');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this event?')) return;
    try {
      await api.delete(`/events/${id}`);
      navigate('/');
    } catch (err) {
      setActionMsg(err.response?.data?.error || 'Delete failed.');
    }
  };

  if (loading) return <p className="text-slate-500">Loading...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  const isOwner = user?.id === event.created_by;
  const isFull = event.registration_count >= event.capacity;

  return (
    <div className="max-w-2xl">
      <Link to="/" className="text-sm text-indigo-600 hover:underline">
        &larr; Back to events
      </Link>

      <article className="mt-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold">{event.title}</h1>
        <p className="mt-2 text-slate-500">{formatDate(event.event_date)}</p>
        {event.location && (
          <p className="mt-1 text-slate-600">{event.location}</p>
        )}
        {event.description && (
          <p className="mt-4 text-slate-700">{event.description}</p>
        )}

        <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
          <span>Organizer: {event.creator_name || 'Unknown'}</span>
          <span>
            {event.registration_count} / {event.capacity} registered
          </span>
        </div>

        {actionMsg && (
          <p className={`mt-4 text-sm ${actionMsg.includes('success') ? 'text-green-600' : 'text-red-600'}`}>
            {actionMsg}
          </p>
        )}

        <div className="mt-6 flex gap-3">
          {user && !isOwner && (
            <button
              onClick={handleRegister}
              disabled={isFull}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {isFull ? 'Event Full' : 'Register'}
            </button>
          )}
          {isOwner && (
            <button
              onClick={handleDelete}
              className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              Delete Event
            </button>
          )}
        </div>
      </article>
    </div>
  );
}
