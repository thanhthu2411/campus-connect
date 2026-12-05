import { Link } from 'react-router-dom';
import CopyLinkButton from './CopyLinkButton.jsx';

function formatDate(value) {
  return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

export default function EventCard({ event, onChange }) {
  return (
    <article className="event-card">
      <Link to={`/events/${event.id}`} className="event-card-link">
        <p className="event-date">{formatDate(event.startsAt)}</p>
        <h2>{event.title}</h2>
        <p>{event.location}</p>
        <p className="event-description">{event.description}</p>
      </Link>
      <div className="event-card-footer">
        <span>{event.attendeesCount} going</span>
        <div className="event-card-actions">
          <CopyLinkButton eventId={event.id} />
          <button type="button" onClick={() => onChange(event)}>{event.joined ? 'Leave' : 'Join'}</button>
        </div>
      </div>
    </article>
  );
}
