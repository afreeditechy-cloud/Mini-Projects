import React from 'react';

/**
 * Standard status badge with color coding and indicator dot.
 */
export default function StatusBadge({ status }) {
  if (!status) return null;

  const normalized = String(status).toUpperCase();

  let badgeClass = 'badge-draft';
  let label = status;

  switch (normalized) {
    case 'PASS':
      badgeClass = 'badge-pass';
      label = 'PASS';
      break;
    case 'FAIL':
      badgeClass = 'badge-fail';
      label = 'FAIL';
      break;
    case 'NOT_EVALUATED':
    case 'NOT EVALUATED':
      badgeClass = 'badge-not-evaluated';
      label = 'NOT EVALUATED';
      break;
    case 'APPROVED':
      badgeClass = 'badge-approved';
      label = 'Approved';
      break;
    case 'REJECTED':
      badgeClass = 'badge-rejected';
      label = 'Rejected';
      break;
    case 'SUBMITTED':
      badgeClass = 'badge-submitted';
      label = 'Submitted';
      break;
    case 'UNDER_REVIEW':
      badgeClass = 'badge-under-review';
      label = 'Under Review';
      break;
    case 'IN_PROGRESS':
      badgeClass = 'badge-submitted';
      label = 'In Progress';
      break;
    case 'DRAFT':
      badgeClass = 'badge-draft';
      label = 'Draft';
      break;
    case 'ACTIVE':
      badgeClass = 'badge-active';
      label = 'Active';
      break;
    case 'INACTIVE':
      badgeClass = 'badge-inactive';
      label = 'Inactive';
      break;
    default:
      badgeClass = 'badge-draft';
      label = status;
  }

  return (
    <span className={`badge ${badgeClass}`}>
      <span className="badge-dot" />
      {label}
    </span>
  );
}
