import React, { useState } from 'react';
import Modal from '../../components/common/Modal';
import { generateApplicationNumber, saveApplication } from '../../services/storage';

export default function NewApplicationModal({
  isOpen,
  onClose,
  instruments,
  currentUser,
  onSaved,
  onToast,
}) {
  const [appNumber, setAppNumber] = useState(() => generateApplicationNumber());
  const [selectedInstId, setSelectedInstId] = useState(() => instruments?.[0]?.id || '');
  const [serialNumber, setSerialNumber] = useState(() => instruments?.[0]?.serialNumber || '');
  const [notes, setNotes] = useState('');
  const [appDate, setAppDate] = useState(() => new Date().toISOString().split('T')[0]);

  const resetForm = () => {
    setAppNumber(generateApplicationNumber());
    if (instruments.length > 0) {
      setSelectedInstId(instruments[0].id);
      setSerialNumber(instruments[0].serialNumber);
    }
    setNotes('');
    setAppDate(new Date().toISOString().split('T')[0]);
  };

  const handleInstrumentChange = (instId) => {
    setSelectedInstId(instId);
    const found = instruments.find((i) => i.id === instId);
    if (found) {
      setSerialNumber(found.serialNumber);
    }
  };

  const selectedInstrument = instruments.find((i) => i.id === selectedInstId);

  const handleSave = (status) => {
    if (!selectedInstrument) {
      onToast('Please select a valid instrument.', 'error');
      return;
    }

    const newApp = {
      applicationNumber: appNumber,
      manufacturer: selectedInstrument.manufacturer || currentUser?.name || 'AFREEDI',
      manufacturerId: selectedInstrument.manufacturerId || 'MFR-001',
      instrumentId: selectedInstrument.id,
      instrumentName: selectedInstrument.name,
      model: selectedInstrument.model,
      serialNumber: serialNumber || selectedInstrument.serialNumber,
      applicationDate: appDate,
      status: status, // 'DRAFT' or 'SUBMITTED'
      notes: notes,
      submittedAt: status === 'SUBMITTED' ? new Date().toISOString() : null,
    };

    saveApplication(newApp);
    onToast(
      status === 'SUBMITTED'
        ? `Application ${appNumber} submitted to the laboratory!`
        : `Application ${appNumber} saved as draft.`,
      'success'
    );
    resetForm();
    onSaved();
    onClose();
  };

  const handleModalClose = () => {
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleModalClose}
      title="Create New NAWI Evaluation Application"
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={handleModalClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => handleSave('DRAFT')}
          >
            Save as Draft
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => handleSave('SUBMITTED')}
          >
            Submit to Laboratory
          </button>
        </>
      }
    >
      <form onSubmit={(e) => e.preventDefault()}>
        <div className="form-grid-2">
          <div className="form-group">
            <label className="form-label">Application Number (Auto-Generated)</label>
            <input
              type="text"
              className="form-control font-mono"
              value={appNumber}
              disabled
            />
          </div>

          <div className="form-group">
            <label className="form-label">Application Date</label>
            <input
              type="date"
              className="form-control"
              value={appDate}
              onChange={(e) => setAppDate(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-grid-2">
          <div className="form-group">
            <label className="form-label">
              Select Instrument <span className="required-star">*</span>
            </label>
            <select
              className="form-control"
              value={selectedInstId}
              onChange={(e) => handleInstrumentChange(e.target.value)}
            >
              {instruments.map((inst) => (
                <option key={inst.id} value={inst.id}>
                  {inst.name} ({inst.model}) - {inst.manufacturer}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">
              Unit Serial Number <span className="required-star">*</span>
            </label>
            <input
              type="text"
              className="form-control font-mono"
              value={serialNumber}
              onChange={(e) => setSerialNumber(e.target.value)}
              placeholder="e.g. SN-2026-PS3K-881"
              required
            />
          </div>
        </div>

        {selectedInstrument && (
          <div
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              padding: '0.85rem',
              marginBottom: '1rem',
              fontSize: '0.825rem',
            }}
          >
            <strong>Selected Instrument Specifications:</strong>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginTop: '0.4rem' }}>
              <div>Class: Class {selectedInstrument.accuracyClass}</div>
              <div>Max Capacity: {selectedInstrument.maxCapacity} g</div>
              <div>Min Capacity: {selectedInstrument.minCapacity} g</div>
              <div>Interval e: {selectedInstrument.verificationInterval} g</div>
              <div>Interval d: {selectedInstrument.scaleInterval} g</div>
              <div>Manufacturer: {selectedInstrument.manufacturer}</div>
            </div>
          </div>
        )}

        <div className="form-group">
          <label className="form-label">Filing Notes / Batch Details</label>
          <textarea
            className="form-control"
            rows={3}
            placeholder="e.g. Standard verification evaluation for new production batch 2026/Q1..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </form>
    </Modal>
  );
}
