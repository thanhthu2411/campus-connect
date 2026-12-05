import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { eventsApi } from '../api/client.js';
import EventCard from '../components/EventCard.jsx';

function ActivityGroup({ title, events, onChange }) {
  return (
    <section className="activity-group">
      <h2>{title}</h2>
      {events.length === 0 ? <p className="empty-message">No activities here yet.</p> : (
        <div className="event-grid">
          {events.map((event) => <EventCard key={event.id} event={event} onChange={onChange} />)}
        </div>
      )}
    </section>
  );
}

export default function MyActivitiesPage() {
  const [events, setEvents] = useState([]);
  const [state, setState] = useState({ loading: true, error: '' });

  useEffect(() => {
    eventsApi.mine().then(({ events: loadedEvents }) => {
      setEvents(loadedEvents);
      setState({ loading: false, error: '' });
    }).catch((error) => setState({ loading: false, error: error.message }));
  }, []);

  async function leave(event) {
    try {
      await eventsApi.leave(event.id);
      setEvents((current) => current.filter((item) => item.id !== event.id));
    } catch (error) {
      setState((current) => ({ ...current, error: error.message }));
    }
  }

  const now = new Date();
  const upcoming = events.filter((event) => new Date(event.startsAt) > now);
  const past = events.filter((event) => new Date(event.startsAt) <= now);

  return (
    <main className="content-shell">
      <header className="page-header">
        <div className="page-header-main"><p className="eyebrow">Campus Connect</p><h1>My activities</h1></div>
        <Link to="/">Back to Home</Link>
      </header>
      {state.loading && <p className="status-message">Loading your activities...</p>}
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      {!state.loading && !state.error && <><ActivityGroup title="Upcoming" events={upcoming} onChange={leave} /><ActivityGroup title="Past" events={past} onChange={leave} /></>}
    </main>
  );
}

