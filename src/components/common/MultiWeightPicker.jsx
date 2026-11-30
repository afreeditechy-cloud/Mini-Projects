import React, { useState } from 'react';
import Modal from './Modal';
import { calculateCombinedReferenceLoad } from '../../services/calculations';
import { Weight, Plus, Minus, AlertCircle, Check } from 'lucide-react';

/**
 * MultiWeightPicker Modal
 * Allows lab assistants to compose a combined reference load from multiple certified reference weights.
 * Validates active weights, positive quantities, unit matching, and calculates:
 * Combined Reference Load = Sum of (Calibrated Value × Quantity)
 */
export default function MultiWeightPicker({
  isOpen,
  onClose,
  activeWeights = [],
  onApply,
  _currentWeightId,
}) {
  // Map of weightId -> quantity
  const [quantities, setQuantities] = useState(() => {
    const init = {};
    activeWeights.forEach((w) => {
      init[w.id] = 0;
    });
    return init;
  });

  const handleQtyChange = (weightId, newQty) => {
    const num = Math.max(0, parseInt(newQty, 10) || 0);
    setQuantities((prev) => ({
      ...prev,
      [weightId]: num,
    }));
  };

  const increment = (weightId) => {
    setQuantities((prev) => ({
      ...prev,
      [weightId]: (prev[weightId] || 0) + 1,
    }));
  };

  const decrement = (weightId) => {
    setQuantities((prev) => ({
      ...prev,
      [weightId]: Math.max(0, (prev[weightId] || 0) - 1),
    }));
  };

  // Compile selections for validation
  const selections = activeWeights
    .filter((w) => (quantities[w.id] || 0) > 0)
    .map((w) => ({
      weight: w,
      quantity: quantities[w.id],
    }));

  const calcResult = calculateCombinedReferenceLoad(selections);

  const handleApply = () => {
    if (!calcResult.valid) return;

    // Create a compact label like "WT-DEMO-010 (x1) + WT-DEMO-005 (x1)"
    const summaryLabel = calcResult.items
      .map((i) => (i.quantity > 1 ? `${i.weightId} (×${i.quantity})` : i.weightId))
      .join(' + ');

    onApply({
      totalLoad: calcResult.totalLoad,
      summaryLabel,
      items: calcResult.items,
      unit: calcResult.unit,
    });
    onClose();
  };

  const footer = (
    <>
      <button type="button" className="btn btn-secondary" onClick={onClose}>
        Cancel
      </button>
      <button
        type="button"
        className="btn btn-primary"
        onClick={handleApply}
        disabled={!calcResult.valid}
      >
        <Check size={16} />
        <span>Apply Combined Load ({calcResult.valid ? `${calcResult.totalLoad} ${calcResult.unit}` : '0 g'})</span>
      </button>
    </>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Compose Combined Reference Weight Load"
      footer={footer}
      size="lg"
    >
      <div>
        <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1rem' }}>
          Select one or multiple certified active reference weights. The combined reference load is strictly calculated as the sum of <code>Calibrated Value × Quantity</code>.
        </p>

        {/* Weights selection list */}
        <div className="table-responsive" style={{ marginBottom: '1rem' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference Weight ID</th>
                <th>Nominal Value</th>
                <th>Calibrated Certified Value</th>
                <th>Unit</th>
                <th style={{ width: '150px' }}>Quantity</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {activeWeights.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center" style={{ padding: '1.5rem', color: '#64748b' }}>
                    No active reference weights available in system.
                  </td>
                </tr>
              ) : (
                activeWeights.map((w) => {
                  const qty = quantities[w.id] || 0;
                  const subtotal = Number((w.calibratedValue * qty).toFixed(4));

                  return (
                    <tr key={w.id} style={{ background: qty > 0 ? '#f0fdfa' : undefined }}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <Weight size={15} color="#0d9488" />
                          <strong>{w.id}</strong>
                        </div>
                      </td>
                      <td>{w.nominalValue} {w.unit}</td>
                      <td>
                        <code>{w.calibratedValue} {w.unit}</code>
                      </td>
                      <td>{w.unit}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline btn-icon-only"
                            onClick={() => decrement(w.id)}
                            disabled={qty === 0}
                          >
                            <Minus size={13} />
                          </button>
                          <input
                            type="number"
                            min="0"
                            className="obs-input"
                            style={{ width: '56px', textAlign: 'center' }}
                            value={qty}
                            onChange={(e) => handleQtyChange(w.id, e.target.value)}
                          />
                          <button
                            type="button"
                            className="btn btn-sm btn-outline btn-icon-only"
                            onClick={() => increment(w.id)}
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </td>
                      <td>
                        <strong>{subtotal} {w.unit}</strong>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Calculation Summary Box */}
        <div
          style={{
            background: calcResult.valid ? '#f0fdf4' : '#fffbeb',
            border: `1px solid ${calcResult.valid ? '#bbf7d0' : '#fde68a'}`,
            borderRadius: '6px',
            padding: '0.85rem 1rem',
          }}
        >
          {calcResult.valid ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <span style={{ fontSize: '0.825rem', color: '#166534', fontWeight: 600 }}>
                  Combined Reference Load Formula:
                </span>
                <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#15803d' }}>
                  {calcResult.totalLoad} {calcResult.unit}
                </span>
              </div>
              <div style={{ fontSize: '0.8rem', color: '#15803d', fontFamily: 'var(--font-mono)' }}>
                {calcResult.formula}
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#b45309', fontSize: '0.825rem' }}>
              <AlertCircle size={16} />
              <span>{calcResult.error || 'Please select at least one reference weight standard.'}</span>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
