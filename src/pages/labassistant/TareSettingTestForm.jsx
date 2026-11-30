import React, { useState } from 'react';
import StatusBadge from '../../components/common/StatusBadge';
import MultiWeightPicker from '../../components/common/MultiWeightPicker';
import { Plus, Trash2, Calculator, Sparkles, Layers, Info } from 'lucide-react';

export default function TareSettingTestForm({
  observations,
  setObservations,
  calculationResult,
  onCalculate,
  activeWeights,
  toleranceLimit,
  isLocked,
}) {
  const [pickerIndex, setPickerIndex] = useState(null);

  const handleRowChange = (index, field, value) => {
    const updated = [...observations];
    updated[index] = { ...updated[index], [field]: value };
    setObservations(updated);
  };

  const addRow = () => {
    const nextSeq = observations.length + 1;
    setObservations([
      ...observations,
      {
        seq: nextSeq,
        tareLoad: '',
        observedResidual: '',
        additionalLoad: 0,
        unit: 'g',
      },
    ]);
  };

  const removeRow = (index) => {
    if (observations.length <= 1) return;
    const updated = observations.filter((_, i) => i !== index);
    const reindexed = updated.map((r, i) => ({ ...r, seq: i + 1 }));
    setObservations(reindexed);
  };

  const prefillSampleData = () => {
    setObservations([
      { seq: 1, tareLoad: 5000, observedResidual: 0, additionalLoad: 0, unit: 'g' },
      { seq: 2, tareLoad: 10000, observedResidual: 2, additionalLoad: 0, unit: 'g' },
    ]);
  };

  const handleWeightApplied = (result) => {
    if (pickerIndex === null) return;
    handleRowChange(pickerIndex, 'tareLoad', result.totalLoad);
    setPickerIndex(null);
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#0f172a' }}>
            Test 5: Tare Setting Accuracy
          </h3>
          <p style={{ fontSize: '0.825rem', color: '#64748b' }}>
            Evaluate the accuracy of the tare-setting operation. (Simplified Project Calculation: Tare Setting Error = Observed Residual Error)
          </p>
        </div>

        {!isLocked && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={prefillSampleData}
              title="Fill standard tare setting observations"
            >
              <Sparkles size={14} color="#0d9488" />
              <span>Fill Example Readings</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={addRow}
            >
              <Plus size={14} />
              <span>Add Row</span>
            </button>
          </div>
        )}
      </div>

      {/* Simplified Methodology Notice */}
      <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '0.75rem 1rem', borderRadius: '6px', marginBottom: '1.25rem', display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
        <Info size={18} color="#0284c7" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div style={{ fontSize: '0.8rem', color: '#334155', lineHeight: '1.4' }}>
          <strong>Documented Methodology:</strong> This section implements an explicitly documented simplified project check (comparing observed residual setting error against the configured tolerance). It does not claim to execute the exhaustive formal changeover differential sequence.
        </div>
      </div>

      {/* Observation Table */}
      <div className="obs-table-container">
        <table className="obs-table">
          <thead>
            <tr>
              <th style={{ width: '45px' }}>Seq</th>
              <th>Reference Tare Load (g)</th>
              <th>Observed Tare-Setting Residual (g)</th>
              <th>Additional Changeover Load (g)</th>
              <th style={{ width: '60px' }}>Unit</th>
              {!isLocked && <th style={{ width: '50px' }}>Action</th>}
            </tr>
          </thead>
          <tbody>
            {observations.map((row, idx) => (
              <tr key={idx}>
                <td style={{ fontWeight: 600, color: '#64748b' }}>{row.seq || idx + 1}</td>
                <td>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <input
                      type="number"
                      step="any"
                      className="obs-input"
                      placeholder="e.g. 5000"
                      value={row.tareLoad}
                      onChange={(e) => handleRowChange(idx, 'tareLoad', e.target.value)}
                      disabled={isLocked}
                    />
                    {!isLocked && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline btn-icon-only"
                        title="Select certified reference weights"
                        onClick={() => setPickerIndex(idx)}
                      >
                        <Layers size={13} color="#0d9488" />
                      </button>
                    )}
                  </div>
                </td>
                <td>
                  <input
                    type="number"
                    step="any"
                    className="obs-input"
                    placeholder="e.g. 0 or 2"
                    value={row.observedResidual}
                    onChange={(e) => handleRowChange(idx, 'observedResidual', e.target.value)}
                    disabled={isLocked}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="any"
                    className="obs-input"
                    placeholder="e.g. 0 (optional changeover)"
                    value={row.additionalLoad}
                    onChange={(e) => handleRowChange(idx, 'additionalLoad', e.target.value)}
                    disabled={isLocked}
                  />
                </td>
                <td style={{ color: '#64748b', fontSize: '0.85rem' }}>{row.unit || 'g'}</td>
                {!isLocked && (
                  <td>
                    <button
                      type="button"
                      className="btn btn-icon-only"
                      style={{ background: 'transparent', border: 'none', color: '#ef4444' }}
                      onClick={() => removeRow(idx)}
                      disabled={observations.length <= 1}
                      title="Remove Row"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Calculate Button */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div style={{ fontSize: '0.85rem', color: '#475569' }}>
          Configured Tare Setting Tolerance Limit: <strong>± {toleranceLimit} g</strong>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onCalculate}
        >
          <Calculator size={16} />
          <span>Compute Tare Setting Accuracy</span>
        </button>
      </div>

      {/* Calculation Results Output */}
      {calculationResult && (
        <div className="calc-result-box">
          <div className="calc-header">
            <div className="calc-title">
              <span>Tare Setting Accuracy Results</span>
              <StatusBadge status={calculationResult.status} />
            </div>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Tolerance: ±{calculationResult.tolerance} {calculationResult.unit}
            </span>
          </div>

          <div className="calc-formula-tag">{calculationResult.formulaName}</div>

          {/* Results Table */}
          <div className="table-responsive" style={{ marginBottom: '1rem', background: '#ffffff' }}>
            <table className="data-table" style={{ fontSize: '0.8rem' }}>
              <thead>
                <tr>
                  <th>Seq</th>
                  <th>Reference Tare Load</th>
                  <th>Observed Residual</th>
                  <th>Additional Load</th>
                  <th>Tare Setting Error</th>
                  <th>Tolerance Limit</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {calculationResult.observations.map((r, i) => (
                  <tr key={i}>
                    <td>{r.seq}</td>
                    <td>{r.tareLoad} g</td>
                    <td>{r.observedResidual} g</td>
                    <td>{r.additionalLoad} g</td>
                    <td style={{ fontWeight: 600 }}>
                      {r.error !== null ? `${r.error >= 0 ? '+' : ''}${r.error} g` : 'Invalid'}
                    </td>
                    <td>±{calculationResult.tolerance} g</td>
                    <td>
                      <StatusBadge status={r.pass ? 'PASS' : r.status || 'FAIL'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ fontSize: '0.825rem', fontWeight: 600, color: '#334155', marginBottom: '0.5rem' }}>
            Calculation Steps & Logs:
          </div>
          <ul className="calc-step-list">
            {calculationResult.steps.map((step, idx) => (
              <li key={idx} className="calc-step-item">
                {step}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Multi-Weight Picker Modal */}
      {pickerIndex !== null && (
        <MultiWeightPicker
          isOpen={pickerIndex !== null}
          onClose={() => setPickerIndex(null)}
          activeWeights={activeWeights}
          onApply={handleWeightApplied}
        />
      )}
    </div>
  );
}
