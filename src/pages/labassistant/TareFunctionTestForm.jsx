import React, { useState } from 'react';
import StatusBadge from '../../components/common/StatusBadge';
import MultiWeightPicker from '../../components/common/MultiWeightPicker';
import { Plus, Trash2, Calculator, Sparkles, Layers } from 'lucide-react';

export default function TareFunctionTestForm({
  observations,
  setObservations,
  calculationResult,
  onCalculate,
  activeWeights,
  toleranceLimit,
  isLocked,
}) {
  const [pickerTarget, setPickerTarget] = useState(null); // { index, field: 'grossLoad' | 'tareLoad' }

  const handleRowChange = (index, field, value) => {
    const updated = [...observations];
    updated[index] = { ...updated[index], [field]: value };

    // Auto-update expected net if gross and tare are numbers
    const g = Number(field === 'grossLoad' ? value : updated[index].grossLoad);
    const t = Number(field === 'tareLoad' ? value : updated[index].tareLoad);
    if (!isNaN(g) && !isNaN(t) && updated[index].grossLoad !== '' && updated[index].tareLoad !== '') {
      updated[index].expectedNet = Number((g - t).toFixed(4));
    }

    setObservations(updated);
  };

  const addRow = () => {
    const nextSeq = observations.length + 1;
    setObservations([
      ...observations,
      {
        seq: nextSeq,
        grossLoad: '',
        tareLoad: '',
        expectedNet: '',
        indicatedNet: '',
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
      { seq: 1, grossLoad: 15000, tareLoad: 5000, expectedNet: 10000, indicatedNet: 10000, unit: 'g' },
      { seq: 2, grossLoad: 20000, tareLoad: 10000, expectedNet: 10000, indicatedNet: 10002, unit: 'g' },
    ]);
  };

  const handleWeightApplied = (result) => {
    if (!pickerTarget) return;
    const { index, field } = pickerTarget;
    handleRowChange(index, field, result.totalLoad);
    setPickerTarget(null);
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#0f172a' }}>
            Test 4: Tare Function Test
          </h3>
          <p style={{ fontSize: '0.825rem', color: '#64748b' }}>
            Check whether tare subtraction is calculated correctly. (Formula: Expected Net = Gross - Tare; Error = Indicated Net - Expected Net; Absolute Error = |Error|)
          </p>
        </div>

        {!isLocked && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={prefillSampleData}
              title="Fill standard tare test observations"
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
              <th>Gross Reference Load (g)</th>
              <th>Tare Reference Load (g)</th>
              <th>Expected Net Load (g)</th>
              <th>Indicated Net Load (g)</th>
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
                      placeholder="e.g. 15000"
                      value={row.grossLoad}
                      onChange={(e) => handleRowChange(idx, 'grossLoad', e.target.value)}
                      disabled={isLocked}
                    />
                    {!isLocked && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline btn-icon-only"
                        title="Select certified reference weights"
                        onClick={() => setPickerTarget({ index: idx, field: 'grossLoad' })}
                      >
                        <Layers size={13} color="#0d9488" />
                      </button>
                    )}
                  </div>
                </td>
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
                        onClick={() => setPickerTarget({ index: idx, field: 'tareLoad' })}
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
                    placeholder="Gross - Tare"
                    value={row.expectedNet ?? ''}
                    onChange={(e) => handleRowChange(idx, 'expectedNet', e.target.value)}
                    disabled={isLocked}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="any"
                    className="obs-input"
                    placeholder="Enter indicated net"
                    value={row.indicatedNet}
                    onChange={(e) => handleRowChange(idx, 'indicatedNet', e.target.value)}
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
          Configured Tare Function Tolerance Limit: <strong>± {toleranceLimit} g</strong>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onCalculate}
        >
          <Calculator size={16} />
          <span>Compute Tare Function</span>
        </button>
      </div>

      {/* Calculation Results Output */}
      {calculationResult && (
        <div className="calc-result-box">
          <div className="calc-header">
            <div className="calc-title">
              <span>Tare Function Calculation Breakdown</span>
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
                  <th>Gross Load</th>
                  <th>Tare Load</th>
                  <th>Expected Net</th>
                  <th>Indicated Net</th>
                  <th>Calculated Error</th>
                  <th>Absolute Error</th>
                  <th>Tolerance Limit</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {calculationResult.observations.map((r, i) => (
                  <tr key={i}>
                    <td>{r.seq}</td>
                    <td>{r.grossLoad} g</td>
                    <td>{r.tareLoad} g</td>
                    <td>{r.expectedNet} g</td>
                    <td>{r.indicatedNet} g</td>
                    <td style={{ fontWeight: 600 }}>
                      {r.error !== null ? `${r.error >= 0 ? '+' : ''}${r.error} g` : 'Invalid'}
                    </td>
                    <td style={{ fontWeight: 600 }}>
                      {r.absError !== null ? `${r.absError} g` : 'Invalid'}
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
      {pickerTarget && (
        <MultiWeightPicker
          isOpen={!!pickerTarget}
          onClose={() => setPickerTarget(null)}
          activeWeights={activeWeights}
          onApply={handleWeightApplied}
        />
      )}
    </div>
  );
}
