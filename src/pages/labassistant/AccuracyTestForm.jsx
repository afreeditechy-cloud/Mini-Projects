import React from 'react';
import StatusBadge from '../../components/common/StatusBadge';
import { Plus, Trash2, Calculator, Sparkles } from 'lucide-react';

export default function AccuracyTestForm({
  observations,
  setObservations,
  calculationResult,
  onCalculate,
  activeWeights,
  toleranceLimit,
  isLocked,
}) {
  const handleRowChange = (index, field, value) => {
    const updated = [...observations];
    updated[index] = { ...updated[index], [field]: value };

    // Auto-update reference load if weight selected
    if (field === 'weightId') {
      const selectedWeight = activeWeights.find((w) => w.id === value);
      if (selectedWeight) {
        updated[index].referenceLoad = selectedWeight.calibratedValue;
      }
    }

    setObservations(updated);
  };

  const addRow = () => {
    const nextSeq = observations.length + 1;
    setObservations([
      ...observations,
      {
        seq: nextSeq,
        condition: 'INCREASING',
        weightId: '',
        referenceLoad: '',
        quantity: 1,
        indication: '',
        unit: 'g',
      },
    ]);
  };

  const removeRow = (index) => {
    if (observations.length <= 1) return;
    const updated = observations.filter((_, i) => i !== index);
    // Re-index seq
    const reindexed = updated.map((row, i) => ({ ...row, seq: i + 1 }));
    setObservations(reindexed);
  };

  const prefillSampleData = () => {
    setObservations([
      { seq: 1, condition: 'ZERO', weightId: '', referenceLoad: 0, quantity: 1, indication: 0, unit: 'g' },
      { seq: 2, condition: 'INCREASING', weightId: 'WT-001', referenceLoad: 1000, quantity: 1, indication: 1000, unit: 'g' },
      { seq: 3, condition: 'INCREASING', weightId: 'WT-DEMO-005', referenceLoad: 5000, quantity: 1, indication: 5000, unit: 'g' },
      { seq: 4, condition: 'INCREASING', weightId: 'WT-DEMO-010', referenceLoad: 10000, quantity: 1, indication: 10000, unit: 'g' },
      { seq: 5, condition: 'INCREASING', weightId: 'WT-DEMO-020', referenceLoad: 20000, quantity: 1, indication: 20000, unit: 'g' },
    ]);
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#0f172a' }}>
            Test 1: Accuracy of Indication
          </h3>
          <p style={{ fontSize: '0.825rem', color: '#64748b' }}>
            Compare instrument indication against selected reference load. (Formula: Error = Indication - Reference Load; Absolute Error = |Error|)
          </p>
        </div>

        {!isLocked && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={prefillSampleData}
              title="Fill standard sample observations"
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
              <th style={{ width: '130px' }}>Load Condition</th>
              <th style={{ width: '170px' }}>Reference Weight</th>
              <th style={{ width: '130px' }}>Ref Load (g)</th>
              <th style={{ width: '80px' }}>Qty</th>
              <th style={{ width: '130px' }}>Indication (g)</th>
              <th style={{ width: '90px' }}>Unit</th>
              {!isLocked && <th style={{ width: '50px' }}>Action</th>}
            </tr>
          </thead>
          <tbody>
            {observations.map((row, idx) => (
              <tr key={idx}>
                <td style={{ fontWeight: 600, color: '#64748b' }}>{row.seq || idx + 1}</td>
                <td>
                  <select
                    className="obs-select"
                    value={row.condition}
                    onChange={(e) => handleRowChange(idx, 'condition', e.target.value)}
                    disabled={isLocked}
                  >
                    <option value="ZERO">ZERO</option>
                    <option value="INCREASING">INCREASING</option>
                  </select>
                </td>
                <td>
                  <select
                    className="obs-select"
                    value={row.weightId}
                    onChange={(e) => handleRowChange(idx, 'weightId', e.target.value)}
                    disabled={isLocked}
                  >
                    <option value="">{row.condition === 'ZERO' ? '-- Zero Tare --' : '-- Custom Ref Load --'}</option>
                    {activeWeights.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.id} ({w.calibratedValue} {w.unit})
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <input
                    type="number"
                    step="any"
                    className="obs-input"
                    value={row.referenceLoad}
                    onChange={(e) => handleRowChange(idx, 'referenceLoad', e.target.value)}
                    placeholder="0"
                    disabled={isLocked}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    min="1"
                    className="obs-input"
                    value={row.quantity || 1}
                    onChange={(e) => handleRowChange(idx, 'quantity', e.target.value)}
                    disabled={isLocked}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="any"
                    className="obs-input"
                    value={row.indication}
                    onChange={(e) => handleRowChange(idx, 'indication', e.target.value)}
                    placeholder="Enter scale reading"
                    disabled={isLocked}
                  />
                </td>
                <td>
                  <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 500 }}>
                    {row.unit || 'g'}
                  </span>
                </td>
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
          Configured Tolerance Limit: <strong>± {toleranceLimit} g</strong>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onCalculate}
        >
          <Calculator size={16} />
          <span>Compute Accuracy of Indication</span>
        </button>
      </div>

      {/* Calculation Output Box */}
      {calculationResult && (
        <div className="calc-result-box">
          <div className="calc-header">
            <div className="calc-title">
              <span>Accuracy Calculation Breakdown</span>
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
                  <th>Condition</th>
                  <th>Reference Load</th>
                  <th>Indication</th>
                  <th>Calculated Error</th>
                  <th>Absolute Error</th>
                  <th>Tolerance Limit</th>
                  <th>Individual Result</th>
                </tr>
              </thead>
              <tbody>
                {calculationResult.observations.map((r, i) => (
                  <tr key={i}>
                    <td>{r.seq}</td>
                    <td>{r.condition}</td>
                    <td>{r.referenceLoad} g</td>
                    <td>{r.indication} g</td>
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
    </div>
  );
}
