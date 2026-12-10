import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import FormField from '../../components/common/FormField';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

const CustomerProfilePage = () => {
  const { refreshUser } = useAuth();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    emergencyName: '',
    emergencyPhone: '',
    emergencyRelation: '',
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await api.get('/customers/me');
        const { user, studentProfile } = res.data.data;
        setForm({
          name: user?.name || '',
          email: user?.email || '',
          phone: user?.phone || '',
          address: studentProfile?.address || '',
          emergencyName: studentProfile?.emergencyContact?.name || '',
          emergencyPhone: studentProfile?.emergencyContact?.phone || '',
          emergencyRelation: studentProfile?.emergencyContact?.relation || '',
        });
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [toast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/customers/me', {
        name: form.name,
        phone: form.phone,
        address: form.address,
        emergencyContact: {
          name: form.emergencyName,
          phone: form.emergencyPhone,
          relation: form.emergencyRelation,
        },
      });
      await refreshUser();
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSkeleton rows={5} height={46} />;

  return (
    <div style={{ maxWidth: 640 }}>
      <h1 style={{ marginBottom: 4, fontSize: '1.45rem' }}>My Profile</h1>
      <p style={{ marginTop: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
        Keep your contact and emergency contact information up to date for Nixon PG records.
      </p>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <FormField label="Full Name" required>
            <input
              type="text"
              className="form-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </FormField>

          <FormField label="Email Address">
            <input type="email" className="form-input" value={form.email} disabled />
          </FormField>

          <FormField label="Phone Number" required>
            <input
              type="tel"
              className="form-input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
          </FormField>

          <FormField label="Permanent Address">
            <textarea
              className="form-textarea"
              rows={2}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </FormField>

          <h3 style={{ fontSize: '1rem', marginTop: 18, marginBottom: 10 }}>Emergency Contact</h3>
          <div className="grid grid-3" style={{ gap: 12 }}>
            <FormField label="Contact Name">
              <input
                type="text"
                className="form-input"
                value={form.emergencyName}
                onChange={(e) => setForm({ ...form, emergencyName: e.target.value })}
              />
            </FormField>
            <FormField label="Contact Phone">
              <input
                type="tel"
                className="form-input"
                value={form.emergencyPhone}
                onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })}
              />
            </FormField>
            <FormField label="Relation">
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Father"
                value={form.emergencyRelation}
                onChange={(e) => setForm({ ...form, emergencyRelation: e.target.value })}
              />
            </FormField>
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CustomerProfilePage;
