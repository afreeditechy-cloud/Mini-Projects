import React from 'react';
import StatusBadge from '../../components/common/StatusBadge';
import { Calculator, Sparkles } from 'lucide-react';

export default function RepeatabilityTestForm({
  series50,
  setSeries50,
  seriesNearMax,
  setSeriesNearMax,
  calculationResult,
  onCalculate,
  activeWeights,
  maxRangeLimit,
  isLocked,
}) {
  const handleReadingChange = (seriesType, index, field, value) => {
    if (seriesType === '50') {
      const updated = [...series50];
      updated[index] = { ...updated[index], [field]: value };
      if (field === 'weightId') {
        const found = activeWeights.find((w) => w.id === value);
        if (found) updated[index].referenceLoad = found.calibratedValue;
      }
      setSeries50(updated);
    } else {
      const updated = [...seriesNearMax];
      updated[index] = { ...updated[index], [field]: value };
      if (field === 'weightId') {
        const found = activeWeights.find((w) => w.id === value);
        if (found) updated[index].referenceLoad = found.calibratedValue;
      }
      setSeriesNearMax(updated);
    }
  };

  const prefillSampleData = () => {
    setSeries50([
      { rep: 1, weightId: 'WT-DEMO-010', referenceLoad: 15000, indication: 15000, unit: 'g' },
      { rep: 2, weightId: 'WT-DEMO-010', referenceLoad: 15000, indication: 15000, unit: 'g' },
      { rep: 3, weightId: 'WT-DEMO-010', referenceLoad: 15000, indication: 15000, unit: 'g' },
      { rep: 4, weightId: 'WT-DEMO-010', referenceLoad: 15000, indication: 15005, unit: 'g' },
      { rep: 5, weightId: 'WT-DEMO-010', referenceLoad: 15000, indication: 15000, unit: 'g' },
    ]);

    setSeriesNearMax([
      { rep: 1, weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: 20000, unit: 'g' },
      { rep: 2, weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: 20000, unit: 'g' },
      { rep: 3, weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: 20000, unit: 'g' },
      { rep: 4, weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: 20000, unit: 'g' },
      { rep: 5, weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: 20000, unit: 'g' },
    ]);
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#0f172a' }}>
            Test 2: Repeatability
          </h3>
          <p style={{ fontSize: '0.825rem', color: '#64748b' }}>
            Verify measurement stability across repeated weighings at 50% capacity and near maximum capacity. (Formula: Range = Max Indication - Min Indication)
          </p>
        </div>

        {!isLocked && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={prefillSampleData}
            title="Fill standard 5-repetition observations"
          >
            <Sparkles size={14} color="#0d9488" />
            <span>Fill Example Readings</span>
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* SERIES 1: 50% CAPACITY */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontWeight: 600, fontSize: '0.9rem', color: '#1e293b' }}>
              Series 1: 50% Capacity (15000 g)
            </span>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>5 Repetitions</span>
          </div>

          <div className="obs-table-container">
            <table className="obs-table">
              <thead>
                <tr>
                  <th style={{ width: '45px' }}>#</th>
                  <th style={{ width: '130px' }}>Ref Weight</th>
                  <th>Indication (g)</th>
                  <th style={{ width: '40px' }}>Unit</th>
                </tr>
              </thead>
              <tbody>
                {series50.map((r, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600, color: '#64748b' }}>Rep {r.rep || i + 1}</td>
                    <td>
                      <select
                        className="obs-select"
                        value={r.weightId}
                        onChange={(e) => handleReadingChange('50', i, 'weightId', e.target.value)}
                        disabled={isLocked}
                      >
                        <option value="">-- Ref Load --</option>
                        {activeWeights.map((w) => (
                          <option key={w.id} value={w.id}>
                            {w.id}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        type="number"
                        step="any"
                        className="obs-input"
                        placeholder="15000"
                        value={r.indication}
                        onChange={(e) => handleReadingChange('50', i, 'indication', e.target.value)}
                        disabled={isLocked}
                      />
                    </td>
                    <td style={{ color: '#64748b', fontSize: '0.85rem' }}>g</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* SERIES 2: NEAR MAXIMUM CAPACITY */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontWeight: 600, fontSize: '0.9rem', color: '#1e293b' }}>
              Series 2: Near Maximum Capacity (20000 g)
            </span>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>5 Repetitions</span>
          </div>

          <div className="obs-table-container">
            <table className="obs-table">
              <thead>
                <tr>
                  <th style={{ width: '45px' }}>#</th>
                  <th style={{ width: '130px' }}>Ref Weight</th>
                  <th>Indication (g)</th>
                  <th style={{ width: '40px' }}>Unit</th>
                </tr>
              </thead>
              <tbody>
                {seriesNearMax.map((r, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600, color: '#64748b' }}>Rep {r.rep || i + 1}</td>
                    <td>
                      <select
                        className="obs-select"
                        value={r.weightId}
                        onChange={(e) => handleReadingChange('nearMax', i, 'weightId', e.target.value)}
                        disabled={isLocked}
                      >
                        <option value="">-- Ref Load --</option>
                        {activeWeights.map((w) => (
                          <option key={w.id} value={w.id}>
                            {w.id}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        type="number"
                        step="any"
                        className="obs-input"
                        placeholder="20000"
                        value={r.indication}
                        onChange={(e) => handleReadingChange('nearMax', i, 'indication', e.target.value)}
                        disabled={isLocked}
                      />
                    </td>
                    <td style={{ color: '#64748b', fontSize: '0.85rem' }}>g</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Calculate Button */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div style={{ fontSize: '0.85rem', color: '#475569' }}>
          Configured Repeatability Max Range Limit: <strong>&le; {maxRangeLimit} g</strong>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onCalculate}
        >
          <Calculator size={16} />
          <span>Compute Repeatability</span>
        </button>
      </div>

      {/* Calculation Results Output */}
      {calculationResult && (
        <div className="calc-result-box">
          <div className="calc-header">
            <div className="calc-title">
              <span>Repeatability Calculation Results</span>
              <StatusBadge status={calculationResult.status} />
            </div>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Acceptance Range Limit: &le; {calculationResult.maxRangeLimit} g
            </span>
          </div>

          <div className="calc-formula-tag">{calculationResult.formulaName}</div>

          {/* Series comparison grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{ background: '#ffffff', padding: '0.85rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <strong>50% Capacity Series</strong>
                <StatusBadge status={calculationResult.series50?.pass ? 'PASS' : calculationResult.series50?.status || 'FAIL'} />
              </div>
              <div style={{ fontSize: '0.825rem', color: '#475569' }}>
                <div>Max: <strong>{calculationResult.series50?.max ?? 'N/A'} g</strong></div>
                <div>Min: <strong>{calculationResult.series50?.min ?? 'N/A'} g</strong></div>
                <div>Calculated Range: <strong>{calculationResult.series50?.range ?? 'N/A'} g</strong></div>
              </div>
            </div>

            <div style={{ background: '#ffffff', padding: '0.85rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <strong>Near Maximum Series</strong>
                <StatusBadge status={calculationResult.seriesNearMax?.pass ? 'PASS' : calculationResult.seriesNearMax?.status || 'FAIL'} />
              </div>
              <div style={{ fontSize: '0.825rem', color: '#475569' }}>
                <div>Max: <strong>{calculationResult.seriesNearMax?.max ?? 'N/A'} g</strong></div>
                <div>Min: <strong>{calculationResult.seriesNearMax?.min ?? 'N/A'} g</strong></div>
                <div>Calculated Range: <strong>{calculationResult.seriesNearMax?.range ?? 'N/A'} g</strong></div>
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
