import React from 'react';
import StatusBadge from '../../components/common/StatusBadge';
import { Calculator, Sparkles } from 'lucide-react';

export default function EccentricityTestForm({
  readings,
  setReadings,
  calculationResult,
  onCalculate,
  activeWeights,
  maxDifferenceLimit,
  isLocked,
}) {
  const handleReadingChange = (index, field, value) => {
    const updated = [...readings];
    updated[index] = { ...updated[index], [field]: value };
    if (field === 'weightId') {
      const found = activeWeights.find((w) => w.id === value);
      if (found) updated[index].referenceLoad = found.calibratedValue;
    }
    setReadings(updated);
  };

  const prefillSampleData = () => {
    setReadings([
      { position: 'FL', label: 'Front Left', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: 10000, unit: 'g' },
      { position: 'FR', label: 'Front Right', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: 10010, unit: 'g' },
      { position: 'RL', label: 'Rear Left', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: 10000, unit: 'g' },
      { position: 'RR', label: 'Rear Right', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: 9990, unit: 'g' },
    ]);
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#0f172a' }}>
            Test 3: Eccentricity
          </h3>
          <p style={{ fontSize: '0.825rem', color: '#64748b' }}>
            Examine variation when load is shifted across the 4 platform corners (FL, FR, RL, RR). (Formula: Difference = Max Indication - Min Indication)
          </p>
        </div>

        {!isLocked && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={prefillSampleData}
            title="Fill standard 4-corner readings"
          >
            <Sparkles size={14} color="#0d9488" />
            <span>Fill Example Readings</span>
          </button>
        )}
      </div>

      {/* Observation Table */}
      <div className="obs-table-container">
        <table className="obs-table">
          <thead>
            <tr>
              <th style={{ width: '80px' }}>Position</th>
              <th style={{ width: '150px' }}>Platform Location</th>
              <th style={{ width: '180px' }}>Reference Weight</th>
              <th style={{ width: '130px' }}>Ref Load (g)</th>
              <th>Indication (g)</th>
              <th style={{ width: '50px' }}>Unit</th>
            </tr>
          </thead>
          <tbody>
            {readings.map((r, i) => (
              <tr key={r.position}>
                <td style={{ fontWeight: 700, color: '#0f172a' }}>{r.position}</td>
                <td>{r.label || r.position}</td>
                <td>
                  <select
                    className="obs-select"
                    value={r.weightId}
                    onChange={(e) => handleReadingChange(i, 'weightId', e.target.value)}
                    disabled={isLocked}
                  >
                    <option value="">-- Ref Load --</option>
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
                    value={r.referenceLoad}
                    onChange={(e) => handleReadingChange(i, 'referenceLoad', e.target.value)}
                    disabled={isLocked}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="any"
                    className="obs-input"
                    placeholder="Enter corner reading"
                    value={r.indication}
                    onChange={(e) => handleReadingChange(i, 'indication', e.target.value)}
                    disabled={isLocked}
                  />
                </td>
                <td style={{ color: '#64748b', fontSize: '0.85rem' }}>{r.unit || 'g'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Calculate Button */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div style={{ fontSize: '0.85rem', color: '#475569' }}>
          Configured Eccentricity Max Difference Limit: <strong>&le; {maxDifferenceLimit} g</strong>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onCalculate}
        >
          <Calculator size={16} />
          <span>Compute Eccentricity</span>
        </button>
      </div>

      {/* Calculation Results Output */}
      {calculationResult && (
        <div className="calc-result-box">
          <div className="calc-header">
            <div className="calc-title">
              <span>Eccentricity Calculation Results</span>
              <StatusBadge status={calculationResult.status} />
            </div>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Acceptance Difference Limit: &le; {calculationResult.maxDifferenceLimit} g
            </span>
          </div>

          <div className="calc-formula-tag">{calculationResult.formulaName}</div>

          {/* Results Summary Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{ background: '#ffffff', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Max Corner Indication</span>
              <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                {calculationResult.max !== null ? `${calculationResult.max} g` : 'N/A'}
              </div>
            </div>

            <div style={{ background: '#ffffff', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Min Corner Indication</span>
              <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                {calculationResult.min !== null ? `${calculationResult.min} g` : 'N/A'}
              </div>
            </div>

            <div style={{ background: '#ffffff', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Eccentricity Difference</span>
              <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                {calculationResult.difference !== null ? `${calculationResult.difference} g` : 'N/A'}
              </div>
            </div>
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
