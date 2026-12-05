import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { eventsApi } from '../api/client.js';
import CopyLinkButton from '../components/CopyLinkButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function formatDate(value) {
  return new Date(value).toLocaleString([], { dateStyle: 'full', timeStyle: 'short' });
}

export default function EventDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [state, setState] = useState({ loading: true, error: '' });

  useEffect(() => {
    setState({ loading: true, error: '' });
    eventsApi.get(id).then(({ event: loadedEvent }) => {
      setEvent(loadedEvent);
      setState({ loading: false, error: '' });
    }).catch((error) => setState({ loading: false, error: error.message }));
  }, [id]);

  async function toggleJoin() {
    if (!user) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }

    try {
      const result = event.joined ? await eventsApi.leave(id) : await eventsApi.join(id);
      setEvent(result.event);
    } catch (error) {
      setState((current) => ({ ...current, error: error.message }));
    }
  }

  if (state.loading) return <p className="status-message">Loading activity...</p>;
  if (state.error && !event) return <main className="content-shell"><p className="form-error" role="alert">{state.error}</p><Link to="/">Back to Home</Link></main>;

  return (
    <main className="content-shell">
      <Link to="/">&lt;- Back to Home</Link>
      <article className="event-detail">
        <p className="event-date">{formatDate(event.startsAt)}</p>
        <h1>{event.title}</h1>
        <p className="event-location">{event.location}</p>
        <p className="event-full-description">{event.description}</p>
        <p>{event.attendeesCount} going</p>
        {state.error && <p className="form-error" role="alert">{state.error}</p>}
        <div className="detail-actions">
          <CopyLinkButton eventId={event.id} />
          <button type="button" onClick={toggleJoin}>{event.joined ? 'Leave activity' : 'Join activity'}</button>
        </div>
      </article>
    </main>
  );
}

