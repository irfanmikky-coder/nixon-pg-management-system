import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, UserX, FileUp, FileCheck2 } from 'lucide-react';
import api, { API_BASE_URL, getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import SearchInput from '../../components/common/SearchInput';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import FormField from '../../components/common/FormField';

const StudentManagementPage = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [docModalStudent, setDocModalStudent] = useState(null);
  const [docFile, setDocFile] = useState(null);
  const [docType, setDocType] = useState('AADHAAR');
  const [docLast4, setDocLast4] = useState('');
  const [editing, setEditing] = useState(null);
  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    emergencyName: '',
    emergencyPhone: '',
  });
  const toast = useToast();

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/customers', { params: { search, limit: 100 } });
      setStudents(res.data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, toast]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const openCreate = () => {
    setEditing(null);
    setForm({ fullName: '', email: '', phone: '', address: '', emergencyName: '', emergencyPhone: '' });
    setModalOpen(true);
  };

  const openEdit = (s) => {
    setEditing(s);
    setForm({
      fullName: s.fullName,
      email: s.email,
      phone: s.phone,
      address: s.address || '',
      emergencyName: s.emergencyContact?.name || '',
      emergencyPhone: s.emergencyContact?.phone || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        address: form.address,
        emergencyContact: { name: form.emergencyName, phone: form.emergencyPhone },
      };
      if (editing) {
        await api.put(`/customers/${editing._id}`, payload);
        toast.success('Student record updated');
      } else {
        await api.post('/customers', payload);
        toast.success('Student registered successfully');
      }
      setModalOpen(false);
      loadStudents();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    if (!deactivateTarget) return;
    setSaving(true);
    try {
      await api.delete(`/customers/${deactivateTarget._id}`);
      toast.success('Student deactivated');
      setDeactivateTarget(null);
      loadStudents();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDocUpload = async (e) => {
    e.preventDefault();
    if (!docModalStudent || !docFile) return;
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('document', docFile);
      fd.append('docType', docType);
      fd.append('docNumberLast4', docLast4);
      await api.post(`/customers/${docModalStudent._id}/document`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Identity document uploaded securely');
      setDocModalStudent(null);
      setDocFile(null);
      loadStudents();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div className="flex-between">
        <div>
          <h1 style={{ marginBottom: 4, fontSize: '1.45rem' }}>Student & Resident Management</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Confidential Nixon PG resident profiles, emergency contacts, and private ID verification.
          </p>
        </div>
        <div className="flex-center">
          <SearchInput value={search} onChange={setSearch} placeholder="Search name, email, phone" />
          <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
            <Plus size={15} /> Register Resident
          </button>
        </div>
      </div>

      <DataTable
        loading={loading}
        data={students}
        emptyTitle="No student records found"
        columns={[
          { key: 'fullName', label: 'Resident Name' },
          { key: 'phone', label: 'Phone' },
          { key: 'email', label: 'Email' },
          {
            key: 'allocation',
            label: 'Allocated Bed',
            render: (s) =>
              s.activeAllocation
                ? `Room ${s.activeAllocation.roomId?.roomNumber} (${s.activeAllocation.bedId?.bedLabel})`
                : 'Unallocated',
          },
          {
            key: 'doc',
            label: 'ID Doc',
            render: (s) =>
              s.identityDocument?.fileName ? (
                <a
                  href={`${API_BASE_URL}/customers/${s._id}/document`}
                  target="_blank"
                  rel="noreferrer"
                  className="badge badge-success"
                >
                  <FileCheck2 size={12} /> {s.identityDocument.docType}
                </a>
              ) : (
                <span className="badge badge-neutral">Not Uploaded</span>
              ),
          },
          {
            key: 'status',
            label: 'Status',
            render: (s) => <StatusBadge status={s.isActive ? 'ACTIVE' : 'INACTIVE'} />,
          },
          {
            key: 'actions',
            label: 'Actions',
            render: (s) => (
              <div className="flex-center">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setDocModalStudent(s)}
                  title="Upload Private ID Document"
                >
                  <FileUp size={14} />
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(s)}>
                  <Pencil size={14} />
                </button>
                {s.isActive && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => setDeactivateTarget(s)}
                    title="Deactivate"
                  >
                    <UserX size={14} />
                  </button>
                )}
              </div>
            ),
          },
        ]}
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Resident' : 'Register Resident'}>
        <form onSubmit={handleSave}>
          <FormField label="Full Name" required>
            <input
              type="text"
              className="form-input"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
            />
          </FormField>
          <div className="grid grid-2" style={{ gap: 12 }}>
            <FormField label="Email" required>
              <input
                type="email"
                className="form-input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </FormField>
            <FormField label="Phone" required>
              <input
                type="tel"
                className="form-input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </FormField>
          </div>
          <FormField label="Permanent Address">
            <textarea
              className="form-textarea"
              rows={2}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </FormField>
          <div className="grid grid-2" style={{ gap: 12 }}>
            <FormField label="Emergency Contact Name">
              <input
                type="text"
                className="form-input"
                value={form.emergencyName}
                onChange={(e) => setForm({ ...form, emergencyName: e.target.value })}
              />
            </FormField>
            <FormField label="Emergency Contact Phone">
              <input
                type="tel"
                className="form-input"
                value={form.emergencyPhone}
                onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })}
              />
            </FormField>
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Resident'}
          </button>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(docModalStudent)}
        onClose={() => setDocModalStudent(null)}
        title={`Upload Private ID for ${docModalStudent?.fullName}`}
      >
        <form onSubmit={handleDocUpload}>
          <FormField label="Document Type">
            <select className="form-select" value={docType} onChange={(e) => setDocType(e.target.value)}>
              <option value="AADHAAR">Aadhaar Card</option>
              <option value="PASSPORT">Passport</option>
              <option value="COLLEGE_ID">College / Work ID</option>
              <option value="DRIVING_LICENSE">Driving License</option>
            </select>
          </FormField>
          <FormField label="Last 4 Digits">
            <input
              type="text"
              maxLength={4}
              className="form-input"
              placeholder="1234"
              value={docLast4}
              onChange={(e) => setDocLast4(e.target.value)}
            />
          </FormField>
          <FormField label="Select File (PDF, JPG, PNG, WEBP)" required>
            <input
              type="file"
              accept=".pdf,image/jpeg,image/png,image/webp"
              onChange={(e) => setDocFile(e.target.files?.[0] || null)}
              required
            />
          </FormField>
          <button type="submit" className="btn btn-primary" disabled={saving || !docFile}>
            {saving ? 'Uploading...' : 'Upload Securely'}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deactivateTarget)}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={handleDeactivate}
        loading={saving}
        title="Deactivate Resident"
        message={`Deactivate ${deactivateTarget?.fullName}? Historical allocations and rent records remain preserved.`}
        confirmLabel="Deactivate"
      />
    </div>
  );
};

export default StudentManagementPage;
