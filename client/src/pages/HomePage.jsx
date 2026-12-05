import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { eventsApi } from '../api/client.js';
import EventCard from '../components/EventCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function HomePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [state, setState] = useState({ loading: true, error: '' });

  useEffect(() => {
    eventsApi.list().then(({ events: loadedEvents }) => {
      setEvents(loadedEvents);
      setState({ loading: false, error: '' });
    }).catch((error) => setState({ loading: false, error: error.message }));
  }, []);

  async function signOut() {
    await logout();
    navigate('/login', { replace: true });
  }

  async function toggleJoin(event) {
    try {
      const result = event.joined ? await eventsApi.leave(event.id) : await eventsApi.join(event.id);
      setEvents((current) => current.map((item) => item.id === event.id ? result.event : item));
    } catch (error) {
      setState((current) => ({ ...current, error: error.message }));
    }
  }

  return (
    <main className="content-shell">
      <header className="page-header">
        <div className="page-header-main"><p className="eyebrow">Campus Connect</p><h1>Upcoming activities</h1></div>
        <nav className="page-nav" aria-label="Main navigation"><Link to="/my-activities">My activities</Link></nav>
        <div className="header-actions"><span>Hi, {user.name}</span><button type="button" onClick={signOut}>Log out</button></div>
      </header>
      {state.loading && <p className="status-message">Loading activities...</p>}
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      {!state.loading && !state.error && events.length === 0 && <p className="empty-message">There are no upcoming activities yet.</p>}
      <section className="event-grid" aria-label="Upcoming activities">
        {events.map((event) => <EventCard key={event.id} event={event} onChange={toggleJoin} />)}
      </section>
    </main>
  );
}
