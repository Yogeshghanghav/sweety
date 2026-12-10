import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { getErrors } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { saveSession } = useAuth();
  const navigate = useNavigate();

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      saveSession(res.data);
      navigate('/');
    } catch (err) {
      setErrors(getErrors(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card auth-card">
      <h1>Log in</h1>
      {errors.general && <p className="error-banner">{errors.general}</p>}
      <form onSubmit={handleSubmit} noValidate>
        <label>
          Email
          <input type="email" name="email" value={form.email} onChange={handleChange} />
        </label>
        <label>
          Password
          <input type="password" name="password" value={form.password} onChange={handleChange} />
        </label>
        <button className="btn" type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Log in'}
        </button>
      </form>
      <p className="muted">
        New here? <Link to="/register">Create an account</Link>
      </p>
    </div>
  );
}
