import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Building2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';
import FormField from '../../components/common/FormField';

const RegisterPage = () => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      toast.success('Registration complete! Welcome to Nixon PG.');
      navigate('/customer/dashboard', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section" style={{ maxWidth: 480 }}>
      <div className="card">
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div className="brand-mark" style={{ margin: '0 auto 10px' }}>
            <Building2 size={20} />
          </div>
          <h1 style={{ fontSize: '1.45rem', marginBottom: 4 }}>Customer Registration</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Create your account to request a bed at Nixon PG
          </p>
        </div>

        {error && (
          <div
            style={{
              padding: 10,
              borderRadius: 6,
              background: 'var(--danger-bg)',
              color: 'var(--danger)',
              fontSize: '0.88rem',
              marginBottom: 14,
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <FormField label="Full Name" required>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Aarav Sharma"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </FormField>

          <FormField label="Email Address" required>
            <input
              type="email"
              className="form-input"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </FormField>

          <FormField label="Phone Number" required>
            <input
              type="tel"
              className="form-input"
              placeholder="e.g. 9876543210"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
          </FormField>

          <FormField label="Password (min. 8 characters)" required>
            <input
              type="password"
              className="form-input"
              minLength={8}
              placeholder="Create a strong password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </FormField>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
            <UserPlus size={16} /> {submitting ? 'Creating Account...' : 'Create Customer Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 18, marginBottom: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Already registered?{' '}
          <Link to="/login" style={{ color: 'var(--brand-primary)', fontWeight: 600 }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
