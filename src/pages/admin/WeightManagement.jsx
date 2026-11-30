import React, { useState } from 'react';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import { Weight, Plus, Search, Edit2 } from 'lucide-react';
import { saveReferenceWeight, updateReferenceWeight, toggleWeightStatus } from '../../services/storage';

export default function WeightManagement({
  weights,
  refreshData,
  onToast,
}) {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingWeight, setEditingWeight] = useState(null);
  const [confirmToggle, setConfirmToggle] = useState(null);

  const [formData, setFormData] = useState({
    id: '',
    nominalValue: 1000,
    calibratedValue: 1000.0,
    unit: 'g',
    status: 'active',
    certificateNumber: '',
  });

  const openCreateModal = () => {
    setEditingWeight(null);
    setFormData({
      id: '',
      nominalValue: 1000,
      calibratedValue: 1000.0,
      unit: 'g',
      status: 'active',
      certificateNumber: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (w) => {
    setEditingWeight(w);
    setFormData({
      id: w.id || '',
      nominalValue: w.nominalValue || 0,
      calibratedValue: w.calibratedValue || 0,
      unit: w.unit || 'g',
      status: w.status || 'active',
      certificateNumber: w.certificateNumber || '',
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.id.trim() || formData.nominalValue <= 0 || formData.calibratedValue <= 0) {
      onToast('Please enter a valid Weight ID and numeric values.', 'error');
      return;
    }

    if (editingWeight) {
      updateReferenceWeight(editingWeight.id, formData);
      onToast(`Reference Weight "${formData.id}" updated.`, 'success');
    } else {
      saveReferenceWeight(formData);
      onToast(`Reference Weight "${formData.id}" registered.`, 'success');
    }

    setModalOpen(false);
    refreshData();
  };

  const handleToggle = (w) => {
    toggleWeightStatus(w.id);
    const newStatus = w.status === 'active' ? 'deactivated' : 'activated';
    onToast(`Reference Weight "${w.id}" has been ${newStatus}.`, 'info');
    refreshData();
  };

  const filteredWeights = weights.filter(
    (w) =>
      w.id?.toLowerCase().includes(search.toLowerCase()) ||
      String(w.nominalValue).includes(search) ||
      String(w.calibratedValue).includes(search)
  );

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">
          <h1>Reference Weight Standards</h1>
          <p>Manage certified reference mass standards utilized during lab evaluations</p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={16} />
            <span>Add Reference Weight</span>
          </button>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-box">
          <Search size={16} color="#94a3b8" />
          <input
            type="text"
            placeholder="Search reference weights by ID, mass..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="table-responsive">
        <table className="data-table">
          <thead>
            <tr>
              <th>Weight ID</th>
              <th>Nominal Value</th>
              <th>Calibrated Certified Value</th>
              <th>Unit</th>
              <th>Calibration Cert #</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredWeights.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  <EmptyState
                    title="No reference weights found"
                    description="No certified reference mass items match your search."
                  />
                </td>
              </tr>
            ) : (
              filteredWeights.map((w) => (
                <tr key={w.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Weight size={16} color="#0d9488" />
                      <strong>{w.id}</strong>
                    </div>
                  </td>
                  <td>{w.nominalValue} {w.unit}</td>
                  <td>
                    <code style={{ fontWeight: 600 }}>{w.calibratedValue} {w.unit}</code>
                  </td>
                  <td>{w.unit}</td>
                  <td>{w.certificateNumber || 'CAL-REG-CERT'}</td>
                  <td>
                    <StatusBadge status={w.status} />
                  </td>
                  <td className="text-right">
                    <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => openEditModal(w)}
                      >
                        <Edit2 size={13} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${w.status === 'active' ? 'btn-secondary' : 'btn-success'}`}
                        onClick={() => setConfirmToggle(w)}
                      >
                        {w.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingWeight ? `Edit Reference Weight: ${editingWeight.id}` : 'Add Reference Standard Weight'}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" form="weight-form" className="btn btn-primary">
              {editingWeight ? 'Save Changes' : 'Register Weight'}
            </button>
          </>
        }
      >
        <form id="weight-form" onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label">
              Weight Identifier (ID) <span className="required-star">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. WT-001 or WT-DEMO-010"
              value={formData.id}
              onChange={(e) => setFormData({ ...formData, id: e.target.value })}
              disabled={!!editingWeight}
              required
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">
                Nominal Value <span className="required-star">*</span>
              </label>
              <input
                type="number"
                step="any"
                className="form-control font-mono"
                placeholder="e.g. 1000"
                value={formData.nominalValue}
                onChange={(e) => setFormData({ ...formData, nominalValue: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Calibrated Certified Value <span className="required-star">*</span>
              </label>
              <input
                type="number"
                step="any"
                className="form-control font-mono"
                placeholder="e.g. 1000.002"
                value={formData.calibratedValue}
                onChange={(e) => setFormData({ ...formData, calibratedValue: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Mass Unit</label>
              <select
                className="form-control"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
              >
                <option value="g">grams (g)</option>
                <option value="kg">kilograms (kg)</option>
                <option value="mg">milligrams (mg)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Initial Availability Status</label>
              <select
                className="form-control"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="active">Active (Available for Tests)</option>
                <option value="inactive">Inactive (Hidden from Dropdowns)</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Calibration Certificate Number</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. CAL-2026-091"
              value={formData.certificateNumber}
              onChange={(e) => setFormData({ ...formData, certificateNumber: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      {/* Confirmation Dialog */}
      {confirmToggle && (
        <ConfirmDialog
          isOpen={!!confirmToggle}
          onClose={() => setConfirmToggle(null)}
          onConfirm={() => handleToggle(confirmToggle)}
          title={confirmToggle.status === 'active' ? 'Deactivate Reference Weight' : 'Activate Reference Weight'}
          message={`Are you sure you want to ${
            confirmToggle.status === 'active'
              ? 'deactivate this reference weight? It will no longer appear in observation load dropdowns.'
              : 'activate this reference weight standard for laboratory testing?'
          }`}
          type={confirmToggle.status === 'active' ? 'warning' : 'success'}
          confirmText={confirmToggle.status === 'active' ? 'Deactivate Weight' : 'Activate Weight'}
        />
      )}
    </div>
  );
}
