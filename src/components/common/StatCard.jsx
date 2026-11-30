import React from 'react';

/**
 * Metric summary card for role dashboards.
 */
export default function StatCard({ label, value, icon: Icon, accent = 'teal', helper }) {
  return (
    <div className={`stat-card accent-${accent}`}>
      <div className="stat-info">
        <span className="stat-label">{label}</span>
        <span className="stat-value">{value}</span>
        {helper && <span className="form-helper" style={{ marginTop: '0.25rem' }}>{helper}</span>}
      </div>
      {Icon && (
        <div className="stat-icon-box">
          <Icon size={22} />
        </div>
      )}
    </div>
  );
}
