import React, { useState } from 'react';
import StatusBadge from '../../components/common/StatusBadge';
import MultiWeightPicker from '../../components/common/MultiWeightPicker';
import { Plus, Trash2, Calculator, Sparkles, Layers, Info } from 'lucide-react';

export default function DiscriminationTestForm({
  observations,
  setObservations,
  calculationResult,
  onCalculate,
  activeWeights,
  toleranceLimit,
  scaleIntervalD = 10,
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
        initialLoad: '',
        initialIndication: '',
        scaleIntervalD: scaleIntervalD || 10,
        additionalLoad: 14,
        finalIndication: '',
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
        initialLoad: 10000,
        initialIndication: 10000,
        scaleIntervalD: scaleIntervalD || 10,
        additionalLoad: 14,
        finalIndication: 10010,
        unit: 'g',
      },
      {
        seq: 2,
        initialLoad: 20000,
        initialIndication: 20000,
        scaleIntervalD: scaleIntervalD || 10,
        additionalLoad: 14,
        finalIndication: 20010,
        unit: 'g',
      },
    ]);
  };

  const handleWeightApplied = (result) => {
    if (pickerIndex === null) return;
    handleRowChange(pickerIndex, 'initialLoad', result.totalLoad);
    setPickerIndex(null);
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#0f172a' }}>
            Test 6: Discrimination Test
          </h3>
          <p style={{ fontSize: '0.825rem', color: '#64748b' }}>
            Check digital indication response to small additional loads. (Simplified Check: Indication Change = Final - Initial; Difference = |Indication Change - Expected Change|)
          </p>
        </div>

        {!isLocked && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={prefillSampleData}
              title="Fill standard discrimination test observations"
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
          <strong>Documented Methodology:</strong> This section is an explicitly identified simplified project discrimination check (evaluating whether additional load creates the expected one-scale-interval step change of <code>d = {scaleIntervalD} g</code>). It does not claim to implement the complete formal incremental-load test sequence.
        </div>
      </div>

      {/* Observation Table */}
      <div className="obs-table-container">
        <table className="obs-table">
          <thead>
            <tr>
              <th style={{ width: '45px' }}>Seq</th>
              <th>Initial Reference Load (g)</th>
              <th>Initial Indication (g)</th>
              <th style={{ width: '100px' }}>Interval d (g)</th>
              <th>Additional Load (g)</th>
              <th>Final Indication (g)</th>
              <th style={{ width: '50px' }}>Unit</th>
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
                      placeholder="e.g. 10000"
                      value={row.initialLoad}
                      onChange={(e) => handleRowChange(idx, 'initialLoad', e.target.value)}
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
                    placeholder="e.g. 10000"
                    value={row.initialIndication}
                    onChange={(e) => handleRowChange(idx, 'initialIndication', e.target.value)}
                    disabled={isLocked}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="any"
                    className="obs-input"
                    value={row.scaleIntervalD || scaleIntervalD || 10}
                    onChange={(e) => handleRowChange(idx, 'scaleIntervalD', e.target.value)}
                    disabled={isLocked}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="any"
                    className="obs-input"
                    placeholder="e.g. 14"
                    value={row.additionalLoad}
                    onChange={(e) => handleRowChange(idx, 'additionalLoad', e.target.value)}
                    disabled={isLocked}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="any"
                    className="obs-input"
                    placeholder="e.g. 10010"
                    value={row.finalIndication}
                    onChange={(e) => handleRowChange(idx, 'finalIndication', e.target.value)}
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
          Configured Discrimination Tolerance Limit: <strong>± {toleranceLimit} g</strong> (Expected Step: {scaleIntervalD} g)
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onCalculate}
        >
          <Calculator size={16} />
          <span>Compute Discrimination</span>
        </button>
      </div>

      {/* Calculation Results Output */}
      {calculationResult && (
        <div className="calc-result-box">
          <div className="calc-header">
            <div className="calc-title">
              <span>Discrimination Calculation Results</span>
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
                  <th>Initial Indication</th>
                  <th>Additional Load</th>
                  <th>Final Indication</th>
                  <th>Observed Change</th>
                  <th>Expected Change</th>
                  <th>Difference</th>
                  <th>Tolerance Limit</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {calculationResult.observations.map((r, i) => (
                  <tr key={i}>
                    <td>{r.seq}</td>
                    <td>{r.initialIndication} g</td>
                    <td>{r.additionalLoad} g</td>
                    <td>{r.finalIndication} g</td>
                    <td style={{ fontWeight: 600 }}>
                      {r.indicationChange !== null ? `${r.indicationChange} g` : 'Invalid'}
                    </td>
                    <td>{r.expectedChange} g</td>
                    <td style={{ fontWeight: 600 }}>
                      {r.difference !== null ? `${r.difference} g` : 'Invalid'}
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
