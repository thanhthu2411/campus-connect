import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthForm({ mode }) {
  const isRegister = mode === 'register';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isRegister) await register(form);
      else await login({ email: form.email, password: form.password });
      navigate(location.state?.from || '/', { replace: true });
    } catch (submissionError) {
      setError(submissionError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="form-shell">
      <p className="eyebrow">Campus Connect</p>
      <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
      <form onSubmit={submit} className="auth-form">
        {isRegister && <label>Name<input name="name" value={form.name} onChange={updateField} required autoComplete="name" /></label>}
        <label>Email<input name="email" type="email" value={form.email} onChange={updateField} required autoComplete="email" /></label>
        <label>Password<input name="password" type="password" value={form.password} onChange={updateField} minLength="8" required autoComplete={isRegister ? 'new-password' : 'current-password'} /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" disabled={submitting}>{submitting ? 'Please wait...' : isRegister ? 'Register' : 'Log in'}</button>
      </form>
      <p>{isRegister ? 'Already have an account?' : 'New to Campus Connect?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Log in' : 'Register'}</Link></p>
    </main>
  );
}

