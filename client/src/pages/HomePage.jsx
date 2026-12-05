import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function HomePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function signOut() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <main className="app-shell">
      <p className="eyebrow">Campus Connect</p>
      <h1>Welcome, {user.name}.</h1>
      <p className="intro">Upcoming campus activities will appear here in Phase 3.</p>
      <button type="button" onClick={signOut}>Log out</button>
    </main>
  );
}
