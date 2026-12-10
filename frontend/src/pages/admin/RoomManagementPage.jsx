import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, ImagePlus } from 'lucide-react';
import api, { getAssetUrl, getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import SearchInput from '../../components/common/SearchInput';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import FormField from '../../components/common/FormField';

const RoomManagementPage = () => {
  const [rooms, setRooms] = useState([]);
  const [floors, setFloors] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [photoModalRoom, setPhotoModalRoom] = useState(null);
  const [photoFiles, setPhotoFiles] = useState([]);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    roomNumber: '',
    floorId: '',
    sharingType: 2,
    airConditioning: 'AC',
    rentPerBed: 8000,
    description: '',
    amenitiesText: 'Wi-Fi, Wardrobe, Study Desk',
    isActive: true,
    isUnderMaintenance: false,
  });

  const toast = useToast();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [roomsRes, floorsRes] = await Promise.all([
        api.get('/rooms', { params: { includeInactive: true, limit: 100, search } }),
        api.get('/floors'),
      ]);
      setRooms(roomsRes.data.data || []);
      setFloors(floorsRes.data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      roomNumber: '',
      floorId: floors[0]?._id || '',
      sharingType: 2,
      airConditioning: 'AC',
      rentPerBed: 8500,
      description: '',
      amenitiesText: 'Wi-Fi, Wardrobe, Study Desk',
      isActive: true,
      isUnderMaintenance: false,
    });
    setModalOpen(true);
  };

  const openEdit = (room) => {
    setEditing(room);
    setForm({
      roomNumber: room.roomNumber,
      floorId: room.floorId?._id || room.floorId,
      sharingType: room.sharingType,
      airConditioning: room.airConditioning,
      rentPerBed: room.rentPerBed,
      description: room.description || '',
      amenitiesText: (room.amenities || []).join(', '),
      isActive: room.isActive,
      isUnderMaintenance: room.isUnderMaintenance,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        roomNumber: form.roomNumber,
        floorId: form.floorId,
        sharingType: Number(form.sharingType),
        capacity: Number(form.sharingType),
        airConditioning: form.airConditioning,
        rentPerBed: Number(form.rentPerBed),
        description: form.description,
        amenities: form.amenitiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        isActive: form.isActive,
        isUnderMaintenance: form.isUnderMaintenance,
      };
      if (editing) {
        await api.put(`/rooms/${editing._id}`, payload);
        toast.success('Room updated successfully');
      } else {
        await api.post('/rooms', payload);
        toast.success('Room and beds created successfully');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleUploadPhotos = async (e) => {
    e.preventDefault();
    if (!photoModalRoom || photoFiles.length === 0) return;
    setSaving(true);
    try {
      const formData = new FormData();
      Array.from(photoFiles).forEach((f) => formData.append('images', f));
      const res = await api.post(`/rooms/${photoModalRoom._id}/images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setPhotoModalRoom(res.data.data);
      setPhotoFiles([]);
      toast.success('Room photos uploaded');
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleRemovePhoto = async (imgUrl) => {
    const filename = imgUrl.split('/').pop();
    try {
      await api.delete(`/rooms/${photoModalRoom._id}/images/${filename}`);
      setPhotoModalRoom((prev) => ({
        ...prev,
        images: prev.images.filter((i) => i !== imgUrl),
      }));
      toast.success('Image removed');
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await api.delete(`/rooms/${deleteTarget._id}`);
      toast.success('Room removed/deactivated');
      setDeleteTarget(null);
      loadData();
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
          <h1 style={{ marginBottom: 4, fontSize: '1.45rem' }}>Room Management</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Configure AC/Non-AC, sharing capacity, monthly rent per bed, and room photos.
          </p>
        </div>
        <div className="flex-center">
          <SearchInput value={search} onChange={setSearch} placeholder="Search room #" />
          <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
            <Plus size={15} /> Add Room
          </button>
        </div>
      </div>

      <DataTable
        loading={loading}
        data={rooms}
        emptyTitle="No rooms found"
        columns={[
          { key: 'roomNumber', label: 'Room #' },
          { key: 'floor', label: 'Floor', render: (r) => r.floorId?.floorName || '-' },
          { key: 'sharingType', label: 'Sharing', render: (r) => `${r.sharingType}-Sharing` },
          { key: 'ac', label: 'AC Type', render: (r) => <StatusBadge status={r.airConditioning} /> },
          {
            key: 'rentPerBed',
            label: 'Rent / Bed',
            render: (r) => `₹${Number(r.rentPerBed).toLocaleString('en-IN')}`,
          },
          {
            key: 'beds',
            label: 'Beds (Occ / Avail / Total)',
            render: (r) => `${r.occupiedBeds} / ${r.availableBeds} / ${r.totalBeds}`,
          },
          { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.availabilityStatus} /> },
          {
            key: 'actions',
            label: 'Actions',
            render: (r) => (
              <div className="flex-center">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setPhotoModalRoom(r)}
                  title="Manage Room Photos"
                >
                  <ImagePlus size={14} />
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(r)}>
                  <Pencil size={14} />
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(r)}>
                  <Trash2 size={14} />
                </button>
              </div>
            ),
          },
        ]}
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit Room ${editing.roomNumber}` : 'Create Room'}>
        <form onSubmit={handleSave}>
          <div className="grid grid-2" style={{ gap: 12 }}>
            <FormField label="Room Number" required>
              <input
                type="text"
                className="form-input"
                value={form.roomNumber}
                onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
                required
              />
            </FormField>
            <FormField label="Floor" required>
              <select
                className="form-select"
                value={form.floorId}
                onChange={(e) => setForm({ ...form, floorId: e.target.value })}
                required
              >
                {floors.map((f) => (
                  <option key={f._id} value={f._id}>
                    Floor {f.floorNumber} ({f.floorName})
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Sharing Capacity" required>
              <select
                className="form-select"
                value={form.sharingType}
                onChange={(e) => setForm({ ...form, sharingType: Number(e.target.value) })}
              >
                <option value={2}>2 Sharing (2 Beds)</option>
                <option value={3}>3 Sharing (3 Beds)</option>
                <option value={4}>4 Sharing (4 Beds)</option>
                <option value={5}>5 Sharing (5 Beds)</option>
              </select>
            </FormField>
            <FormField label="AC Configuration" required>
              <select
                className="form-select"
                value={form.airConditioning}
                onChange={(e) => setForm({ ...form, airConditioning: e.target.value })}
              >
                <option value="AC">AC</option>
                <option value="NON_AC">NON_AC</option>
              </select>
            </FormField>
          </div>
          <FormField label="Monthly Rent Per Bed (₹)" required>
            <input
              type="number"
              className="form-input"
              min={0}
              value={form.rentPerBed}
              onChange={(e) => setForm({ ...form, rentPerBed: e.target.value })}
              required
            />
          </FormField>
          <FormField label="Amenities (comma-separated)">
            <input
              type="text"
              className="form-input"
              value={form.amenitiesText}
              onChange={(e) => setForm({ ...form, amenitiesText: e.target.value })}
            />
          </FormField>
          <FormField label="Description">
            <textarea
              className="form-textarea"
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </FormField>
          <div className="flex-center" style={{ gap: 18, marginBottom: 16 }}>
            <label className="flex-center">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              Room Active
            </label>
            <label className="flex-center">
              <input
                type="checkbox"
                checked={form.isUnderMaintenance}
                onChange={(e) => setForm({ ...form, isUnderMaintenance: e.target.checked })}
              />
              Under Maintenance
            </label>
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Room'}
          </button>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(photoModalRoom)}
        onClose={() => setPhotoModalRoom(null)}
        title={`Room ${photoModalRoom?.roomNumber} Photos`}
      >
        <div style={{ display: 'grid', gap: 14 }}>
          {photoModalRoom?.images?.length > 0 ? (
            <div className="grid grid-2" style={{ gap: 10 }}>
              {photoModalRoom.images.map((img) => (
                <div key={img} style={{ position: 'relative' }}>
                  <img src={getAssetUrl(img)} alt="Room" style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 6 }} />
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    style={{ position: 'absolute', top: 6, right: 6 }}
                    onClick={() => handleRemovePhoto(img)}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>No photos uploaded yet for this room.</p>
          )}
          <form onSubmit={handleUploadPhotos}>
            <FormField label="Upload JPG, PNG, or WEBP Images (max 5 MB each)">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(e) => setPhotoFiles(e.target.files)}
              />
            </FormField>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving || photoFiles.length === 0}>
              {saving ? 'Uploading...' : 'Upload Selected Photos'}
            </button>
          </form>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Delete Room"
        message={`Delete Room ${deleteTarget?.roomNumber}? Rooms with historical allocations will be deactivated instead.`}
        confirmLabel="Confirm"
      />
    </div>
  );
};

export default RoomManagementPage;
