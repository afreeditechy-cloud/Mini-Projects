import React, { useState } from 'react';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { SlidersHorizontal, Save, RotateCcw, AlertTriangle, CheckCircle } from 'lucide-react';
import { updateAcceptanceLimits, resetToSampleData } from '../../services/storage';

export default function LimitsSettings({
  limits,
  currentUser,
  refreshData,
  onToast,
}) {
  const [formData, setFormData] = useState({
    accuracyTolerance: limits.accuracyTolerance ?? 5,
    repeatabilityMaxRange: limits.repeatabilityMaxRange ?? 10,
    eccentricityMaxDifference: limits.eccentricityMaxDifference ?? 10,
  });

  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    const acc = Number(formData.accuracyTolerance);
    const rep = Number(formData.repeatabilityMaxRange);
    const ecc = Number(formData.eccentricityMaxDifference);

    if (isNaN(acc) || acc <= 0 || isNaN(rep) || rep <= 0 || isNaN(ecc) || ecc <= 0) {
      onToast('Acceptance limits must be valid positive numbers.', 'error');
      return;
    }

    updateAcceptanceLimits(
      {
        accuracyTolerance: acc,
        repeatabilityMaxRange: rep,
        eccentricityMaxDifference: ecc,
      },
      currentUser?.name || 'Administrator'
    );

    onToast('Acceptance test limits updated successfully.', 'success');
    refreshData();
  };

  const handleResetData = () => {
    resetToSampleData();
    onToast('Sample data restored to factory defaults.', 'info');
    refreshData();
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">
          <h1>Acceptance Limits & Standards</h1>
          <p>Configure pass/fail acceptance thresholds applied by calculation functions</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', alignItems: 'start' }}>
        {/* Limits Configuration Form */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <SlidersHorizontal size={18} color="#0d9488" />
              <span>Metrological Verification Limits</span>
            </h3>
          </div>

          <form onSubmit={handleSave}>
            <div className="form-group">
              <label className="form-label">
                1. Accuracy of Indication Maximum Tolerance (± grams)
              </label>
              <input
                type="number"
                step="any"
                className="form-control font-mono"
                value={formData.accuracyTolerance}
                onChange={(e) => setFormData({ ...formData, accuracyTolerance: e.target.value })}
                required
              />
              <div className="form-helper">
                Rule: PASS if |Indication - Reference Load| &le; Tolerance for every evaluated reading. (Default: 5 g)
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                2. Repeatability Maximum Allowable Range (&le; grams)
              </label>
              <input
                type="number"
                step="any"
                className="form-control font-mono"
                value={formData.repeatabilityMaxRange}
                onChange={(e) => setFormData({ ...formData, repeatabilityMaxRange: e.target.value })}
                required
              />
              <div className="form-helper">
                Rule: PASS if Range (Max Indication - Min Indication) &le; Limit across both 50% and near-max series. (Default: 10 g)
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                3. Eccentricity Maximum Allowable Difference (&le; grams)
              </label>
              <input
                type="number"
                step="any"
                className="form-control font-mono"
                value={formData.eccentricityMaxDifference}
                onChange={(e) => setFormData({ ...formData, eccentricityMaxDifference: e.target.value })}
                required
              />
              <div className="form-helper">
                Rule: PASS if Difference (Max - Min across FL, FR, RL, RR) &le; Limit. (Default: 10 g)
              </div>
            </div>

            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1rem', marginTop: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                Last updated: {new Date(limits.lastUpdatedAt).toLocaleDateString()} by {limits.lastUpdatedBy}
              </span>
              <button type="submit" className="btn btn-primary">
                <Save size={16} />
                <span>Save Limits</span>
              </button>
            </div>
          </form>
        </div>

        {/* Administration Info Box & Reset Sample Data */}
        <div>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ fontSize: '0.95rem', marginBottom: '0.5rem', color: '#0f172a' }}>
              Active Configuration
            </h4>
            <p style={{ fontSize: '0.825rem', color: '#64748b', marginBottom: '1rem' }}>
              These thresholds are directly ingested by the pure calculation engine across all laboratory evaluations.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', background: '#f8fafc', borderRadius: '4px', fontSize: '0.825rem' }}>
                <span style={{ color: '#475569' }}>Accuracy Tolerance:</span>
                <strong>± {limits.accuracyTolerance} g</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', background: '#f8fafc', borderRadius: '4px', fontSize: '0.825rem' }}>
                <span style={{ color: '#475569' }}>Repeatability Max Range:</span>
                <strong>&le; {limits.repeatabilityMaxRange} g</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', background: '#f8fafc', borderRadius: '4px', fontSize: '0.825rem' }}>
                <span style={{ color: '#475569' }}>Eccentricity Max Diff:</span>
                <strong>&le; {limits.eccentricityMaxDifference} g</strong>
              </div>
            </div>
          </div>

          {/* Reset Sample Data Card */}
          <div className="card" style={{ borderColor: '#fca5a5', background: '#fffafb' }}>
            <h4 style={{ fontSize: '0.95rem', marginBottom: '0.5rem', color: '#b91c1c', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <AlertTriangle size={16} color="#dc2626" />
              <span>Reset Sample Data</span>
            </h4>
            <p style={{ fontSize: '0.8rem', color: '#7f1d1d', marginBottom: '1rem', lineHeight: '1.4' }}>
              Restores factory demonstration data: preloaded users, AFREEDI manufacturer, Precision Scale 3000, certified weights, and demonstration sessions.
            </p>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              style={{ width: '100%' }}
              onClick={() => setConfirmResetOpen(true)}
            >
              <RotateCcw size={14} />
              <span>Reset to Sample Data</span>
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog for Reset */}
      <ConfirmDialog
        isOpen={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={handleResetData}
        title="Reset All Data to Sample State?"
        message="This action will replace all current users, applications, instruments, and evaluation test sessions with the initial demonstration dataset. This action cannot be undone."
        type="danger"
        confirmText="Yes, Reset Everything"
      />
    </div>
  );
}
