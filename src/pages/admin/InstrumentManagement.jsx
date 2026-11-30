import React, { useState } from 'react';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { Scale, Plus, Search, Edit2 } from 'lucide-react';
import { saveInstrument, updateInstrument } from '../../services/storage';

export default function InstrumentManagement({
  instruments,
  manufacturers,
  refreshData,
  onToast,
}) {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingInst, setEditingInst] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    model: '',
    serialNumber: '',
    manufacturer: 'AFREEDI',
    instrumentType: 'Electronic Non-Automatic Weighing Instrument',
    accuracyClass: 'III',
    maxCapacity: 30000,
    minCapacity: 20,
    verificationInterval: 10,
    scaleInterval: 10,
    unit: 'g',
  });

  const openCreateModal = () => {
    setEditingInst(null);
    setFormData({
      name: '',
      model: '',
      serialNumber: '',
      manufacturer: manufacturers[0]?.name || 'AFREEDI',
      instrumentType: 'Electronic Non-Automatic Weighing Instrument',
      accuracyClass: 'III',
      maxCapacity: 30000,
      minCapacity: 20,
      verificationInterval: 10,
      scaleInterval: 10,
      unit: 'g',
    });
    setModalOpen(true);
  };

  const openEditModal = (inst) => {
    setEditingInst(inst);
    setFormData({
      name: inst.name || '',
      model: inst.model || '',
      serialNumber: inst.serialNumber || '',
      manufacturer: inst.manufacturer || 'AFREEDI',
      instrumentType: inst.instrumentType || 'Electronic Non-Automatic Weighing Instrument',
      accuracyClass: inst.accuracyClass || 'III',
      maxCapacity: inst.maxCapacity || 30000,
      minCapacity: inst.minCapacity || 20,
      verificationInterval: inst.verificationInterval || 10,
      scaleInterval: inst.scaleInterval || 10,
      unit: inst.unit || 'g',
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.model.trim() || !formData.serialNumber.trim()) {
      onToast('Please enter Instrument Name, Model, and Serial Number.', 'error');
      return;
    }

    if (editingInst) {
      updateInstrument(editingInst.id, {
        ...formData,
        maxCapacity: Number(formData.maxCapacity),
        minCapacity: Number(formData.minCapacity),
        verificationInterval: Number(formData.verificationInterval),
        scaleInterval: Number(formData.scaleInterval),
      });
      onToast(`Instrument "${formData.name}" updated successfully.`, 'success');
    } else {
      saveInstrument({
        ...formData,
        maxCapacity: Number(formData.maxCapacity),
        minCapacity: Number(formData.minCapacity),
        verificationInterval: Number(formData.verificationInterval),
        scaleInterval: Number(formData.scaleInterval),
      });
      onToast(`Instrument "${formData.name}" registered successfully.`, 'success');
    }

    setModalOpen(false);
    refreshData();
  };

  const filteredInstruments = instruments.filter(
    (i) =>
      i.name?.toLowerCase().includes(search.toLowerCase()) ||
      i.model?.toLowerCase().includes(search.toLowerCase()) ||
      i.serialNumber?.toLowerCase().includes(search.toLowerCase()) ||
      i.manufacturer?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">
          <h1>Instrument Management</h1>
          <p>Configure verified non-automatic weighing instrument definitions and metrological ratings</p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={16} />
            <span>Add Instrument</span>
          </button>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-box">
          <Search size={16} color="#94a3b8" />
          <input
            type="text"
            placeholder="Search instruments by name, model, serial, manufacturer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="table-responsive">
        <table className="data-table">
          <thead>
            <tr>
              <th>Instrument Name</th>
              <th>Model</th>
              <th>Serial Number</th>
              <th>Manufacturer</th>
              <th>Accuracy Class</th>
              <th>Capacity (Max / Min)</th>
              <th>Intervals (e / d)</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredInstruments.length === 0 ? (
              <tr>
                <td colSpan={8}>
                  <EmptyState
                    title="No instruments found"
                    description="No weighing instrument records match your criteria."
                  />
                </td>
              </tr>
            ) : (
              filteredInstruments.map((inst) => (
                <tr key={inst.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Scale size={16} color="#0d9488" />
                      <strong>{inst.name}</strong>
                    </div>
                  </td>
                  <td>{inst.model}</td>
                  <td>
                    <code>{inst.serialNumber}</code>
                  </td>
                  <td>{inst.manufacturer}</td>
                  <td>
                    <span
                      style={{
                        padding: '0.15rem 0.45rem',
                        borderRadius: '4px',
                        background: '#f1f5f9',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                      }}
                    >
                      Class {inst.accuracyClass}
                    </span>
                  </td>
                  <td>
                    {inst.maxCapacity} {inst.unit} / {inst.minCapacity} {inst.unit}
                  </td>
                  <td>
                    e={inst.verificationInterval} {inst.unit} / d={inst.scaleInterval} {inst.unit}
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => openEditModal(inst)}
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
        title={editingInst ? `Edit Instrument: ${editingInst.name}` : 'Register New Weighing Instrument'}
        size="lg"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" form="inst-form" className="btn btn-primary">
              {editingInst ? 'Save Changes' : 'Register Instrument'}
            </button>
          </>
        }
      >
        <form id="inst-form" onSubmit={handleSave}>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">
                Instrument Name <span className="required-star">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Precision Scale 3000"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Manufacturer <span className="required-star">*</span>
              </label>
              <select
                className="form-control"
                value={formData.manufacturer}
                onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
              >
                {manufacturers.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">
                Model Number <span className="required-star">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. PS-3000-X"
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Serial Number <span className="required-star">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. SN-2026-PS3K-881"
                value={formData.serialNumber}
                onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Instrument Type</label>
              <input
                type="text"
                className="form-control"
                value={formData.instrumentType}
                onChange={(e) => setFormData({ ...formData, instrumentType: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Accuracy Class</label>
              <select
                className="form-control"
                value={formData.accuracyClass}
                onChange={(e) => setFormData({ ...formData, accuracyClass: e.target.value })}
              >
                <option value="I">Class I (Special Accuracy)</option>
                <option value="II">Class II (High Accuracy)</option>
                <option value="III">Class III (Medium Accuracy)</option>
                <option value="IIII">Class IIII (Ordinary Accuracy)</option>
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">
                Maximum Capacity (Max in grams) <span className="required-star">*</span>
              </label>
              <input
                type="number"
                step="any"
                className="form-control font-mono"
                value={formData.maxCapacity}
                onChange={(e) => setFormData({ ...formData, maxCapacity: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Minimum Capacity (Min in grams) <span className="required-star">*</span>
              </label>
              <input
                type="number"
                step="any"
                className="form-control font-mono"
                value={formData.minCapacity}
                onChange={(e) => setFormData({ ...formData, minCapacity: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">
                Verification Interval e (grams) <span className="required-star">*</span>
              </label>
              <input
                type="number"
                step="any"
                className="form-control font-mono"
                value={formData.verificationInterval}
                onChange={(e) => setFormData({ ...formData, verificationInterval: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Scale Interval d (grams) <span className="required-star">*</span>
              </label>
              <input
                type="number"
                step="any"
                className="form-control font-mono"
                value={formData.scaleInterval}
                onChange={(e) => setFormData({ ...formData, scaleInterval: e.target.value })}
                required
              />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
