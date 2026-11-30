import React, { useState } from 'react';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { Building2, Plus, Search, Edit2, Mail, Phone, MapPin } from 'lucide-react';
import { saveManufacturer, updateManufacturer } from '../../services/storage';

export default function ManufacturerManagement({
  manufacturers,
  refreshData,
  onToast,
}) {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMfr, setEditingMfr] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    contactPerson: '',
    email: '',
    phone: '',
    address: '',
  });

  const openCreateModal = () => {
    setEditingMfr(null);
    setFormData({
      name: '',
      contactPerson: '',
      email: '',
      phone: '',
      address: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (mfr) => {
    setEditingMfr(mfr);
    setFormData({
      name: mfr.name || '',
      contactPerson: mfr.contactPerson || '',
      email: mfr.email || '',
      phone: mfr.phone || '',
      address: mfr.address || '',
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) {
      onToast('Please enter Manufacturer Name and Email.', 'error');
      return;
    }

    if (editingMfr) {
      updateManufacturer(editingMfr.id, formData);
      onToast(`Manufacturer "${formData.name}" updated successfully.`, 'success');
    } else {
      saveManufacturer(formData);
      onToast(`Manufacturer "${formData.name}" registered successfully.`, 'success');
    }

    setModalOpen(false);
    refreshData();
  };

  const filteredMfrs = manufacturers.filter((m) =>
    m.name?.toLowerCase().includes(search.toLowerCase()) ||
    m.contactPerson?.toLowerCase().includes(search.toLowerCase()) ||
    m.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">
          <h1>Manufacturer Management</h1>
          <p>Register and maintain verified weighing scale manufacturers</p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={16} />
            <span>Add Manufacturer</span>
          </button>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-box">
          <Search size={16} color="#94a3b8" />
          <input
            type="text"
            placeholder="Search manufacturers by name, contact, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="table-responsive">
        <table className="data-table">
          <thead>
            <tr>
              <th>Manufacturer Name</th>
              <th>Contact Person</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Registered Address</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredMfrs.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <EmptyState
                    title="No manufacturers found"
                    description="No manufacturer records match your search criteria."
                  />
                </td>
              </tr>
            ) : (
              filteredMfrs.map((m) => (
                <tr key={m.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Building2 size={16} color="#0d9488" />
                      <strong>{m.name}</strong>
                    </div>
                  </td>
                  <td>{m.contactPerson || 'N/A'}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Mail size={13} color="#94a3b8" />
                      <span>{m.email}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Phone size={13} color="#94a3b8" />
                      <span>{m.phone || 'N/A'}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', maxWidth: '280px' }}>
                      <MapPin size={13} color="#94a3b8" style={{ flexShrink: 0 }} />
                      <span style={{ fontSize: '0.8rem', color: '#475569' }}>{m.address || 'N/A'}</span>
                    </div>
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => openEditModal(m)}
                    >
                      <Edit2 size={13} />
                      <span>Edit</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingMfr ? `Edit Manufacturer: ${editingMfr.name}` : 'Register New Manufacturer'}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" form="mfr-form" className="btn btn-primary">
              {editingMfr ? 'Save Changes' : 'Register Manufacturer'}
            </button>
          </>
        }
      >
        <form id="mfr-form" onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label">
              Manufacturer Company Name <span className="required-star">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. AFREEDI"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Contact Person</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Mohammed Afreedi"
                value={formData.contactPerson}
                onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Official Email <span className="required-star">*</span>
              </label>
              <input
                type="email"
                className="form-control"
                placeholder="contact@afreedi-scales.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. +1 (555) 019-2834"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Physical / Registered Facility Address</label>
            <textarea
              className="form-control"
              rows={2}
              placeholder="Full industrial address..."
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
