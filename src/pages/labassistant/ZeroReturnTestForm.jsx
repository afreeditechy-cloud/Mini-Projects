import React, { useState } from 'react';
import StatusBadge from '../../components/common/StatusBadge';
import MultiWeightPicker from '../../components/common/MultiWeightPicker';
import { Plus, Trash2, Calculator, Sparkles, Layers } from 'lucide-react';

export default function ZeroReturnTestForm({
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
        initialZero: 0,
        appliedLoad: '',
        durationMinutes: 15,
        finalZero: '',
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
      {
        seq: 1,
        initialZero: 0,
        appliedLoad: 20000,
        durationMinutes: 15,
        finalZero: 0,
        unit: 'g',
      },
      {
        seq: 2,
        initialZero: 0,
        appliedLoad: 30000,
        durationMinutes: 30,
        finalZero: 2,
        unit: 'g',
      },
    ]);
  };

  const handleWeightApplied = (result) => {
    if (pickerIndex === null) return;
    handleRowChange(pickerIndex, 'appliedLoad', result.totalLoad);
    setPickerIndex(null);
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#0f172a' }}>
            Test 7: Zero Return Test
          </h3>
          <p style={{ fontSize: '0.825rem', color: '#64748b' }}>
            Compare the zero indication before and after a sustained loading cycle. (Formula: Zero Return Error = |Final Zero Indication - Initial Zero Indication|)
          </p>
        </div>

        {!isLocked && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={prefillSampleData}
              title="Fill standard zero return observations"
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

      {/* Observation Table */}
      <div className="obs-table-container">
        <table className="obs-table">
          <thead>
            <tr>
              <th style={{ width: '45px' }}>Seq</th>
              <th>Initial Zero Indication (g)</th>
              <th>Applied Reference Load (g)</th>
              <th style={{ width: '130px' }}>Duration (min)</th>
              <th>Final Zero Indication (g)</th>
              <th style={{ width: '50px' }}>Unit</th>
              {!isLocked && <th style={{ width: '50px' }}>Action</th>}
            </tr>
          </thead>
          <tbody>
            {observations.map((row, idx) => (
              <tr key={idx}>
                <td style={{ fontWeight: 600, color: '#64748b' }}>{row.seq || idx + 1}</td>
                <td>
                  <input
                    type="number"
                    step="any"
                    className="obs-input"
                    placeholder="0"
                    value={row.initialZero}
                    onChange={(e) => handleRowChange(idx, 'initialZero', e.target.value)}
                    disabled={isLocked}
                  />
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <input
                      type="number"
                      step="any"
                      className="obs-input"
                      placeholder="e.g. 20000"
                      value={row.appliedLoad}
                      onChange={(e) => handleRowChange(idx, 'appliedLoad', e.target.value)}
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
                    min="1"
                    className="obs-input"
                    placeholder="15"
                    value={row.durationMinutes || 15}
                    onChange={(e) => handleRowChange(idx, 'durationMinutes', e.target.value)}
                    disabled={isLocked}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="any"
                    className="obs-input"
                    placeholder="e.g. 0 or 2"
                    value={row.finalZero}
                    onChange={(e) => handleRowChange(idx, 'finalZero', e.target.value)}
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
          Configured Zero Return Tolerance Limit: <strong>&le; {toleranceLimit} g</strong>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onCalculate}
        >
          <Calculator size={16} />
          <span>Compute Zero Return</span>
        </button>
      </div>

      {/* Calculation Results Output */}
      {calculationResult && (
        <div className="calc-result-box">
          <div className="calc-header">
            <div className="calc-title">
              <span>Zero Return Calculation Results</span>
              <StatusBadge status={calculationResult.status} />
            </div>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Tolerance: &le; {calculationResult.tolerance} {calculationResult.unit}
            </span>
          </div>

          <div className="calc-formula-tag">{calculationResult.formulaName}</div>

          {/* Results Table */}
          <div className="table-responsive" style={{ marginBottom: '1rem', background: '#ffffff' }}>
            <table className="data-table" style={{ fontSize: '0.8rem' }}>
              <thead>
                <tr>
                  <th>Seq</th>
                  <th>Initial Zero</th>
                  <th>Applied Load</th>
                  <th>Duration</th>
                  <th>Final Zero</th>
                  <th>Zero Return Error</th>
                  <th>Acceptance Limit</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {calculationResult.observations.map((r, i) => (
                  <tr key={i}>
                    <td>{r.seq}</td>
                    <td>{r.initialZero} g</td>
                    <td>{r.appliedLoad} g</td>
                    <td>{r.durationMinutes} min</td>
                    <td>{r.finalZero} g</td>
                    <td style={{ fontWeight: 600 }}>
                      {r.zeroReturnError !== null ? `${r.zeroReturnError} g` : 'Invalid'}
                    </td>
                    <td>&le; {calculationResult.tolerance} g</td>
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
