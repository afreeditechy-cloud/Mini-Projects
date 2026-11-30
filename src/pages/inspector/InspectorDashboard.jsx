import React, { useState } from 'react';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import {
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  Search,
  ArrowRight,
  FileCheck2,
} from 'lucide-react';

export default function InspectorDashboard({
  applications = [],
  sessions = [],
  onOpenReview,
  onViewReport,
}) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('PENDING');

  // Applications submitted to inspector (UNDER_REVIEW, APPROVED, REJECTED)
  const inspectionApps = applications.filter(
    (a) => a.status === 'UNDER_REVIEW' || a.status === 'APPROVED' || a.status === 'REJECTED'
  );

  const pendingReviews = inspectionApps.filter((a) => a.status === 'UNDER_REVIEW').length;
  const approvedCount = inspectionApps.filter((a) => a.status === 'APPROVED').length;
  const rejectedCount = inspectionApps.filter((a) => a.status === 'REJECTED').length;

  const filtered = inspectionApps.filter((app) => {
    const matchesSearch =
      app.applicationNumber?.toLowerCase().includes(search.toLowerCase()) ||
      app.instrumentName?.toLowerCase().includes(search.toLowerCase()) ||
      app.serialNumber?.toLowerCase().includes(search.toLowerCase()) ||
      app.manufacturer?.toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      filter === 'ALL' ||
      (filter === 'PENDING' && app.status === 'UNDER_REVIEW') ||
      (filter === 'APPROVED' && app.status === 'APPROVED') ||
      (filter === 'REJECTED' && app.status === 'REJECTED');
    return matchesSearch && matchesFilter;
  });

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">
          <h1>Inspectorate Verification Portal</h1>
          <p>Review laboratory calculations, verify observation thresholds, and issue certified reports</p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="stat-grid">
        <StatCard
          label="Pending Reviews"
          value={pendingReviews}
          icon={ClipboardCheck}
          accent="amber"
          helper="Awaiting inspector verdict"
        />
        <StatCard
          label="Approved Evaluations"
          value={approvedCount}
          icon={CheckCircle2}
          accent="green"
          helper="Certificates granted"
        />
        <StatCard
          label="Rejected Filings"
          value={rejectedCount}
          icon={XCircle}
          accent="red"
          helper="Returned to lab for fixes"
        />
      </div>

      {/* Reviews Queue */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">Submitted Evaluation Sessions</h3>
            <p className="card-description">Examine test observations, review calculations, and approve or reject filings</p>
          </div>
        </div>

        {/* Filter bar */}
        <div className="filter-bar" style={{ padding: '0 0.5rem' }}>
          <div className="search-box">
            <Search size={16} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search by app #, instrument, manufacturer, serial..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label style={{ fontSize: '0.8rem', color: '#64748b' }}>Filter Queue:</label>
            <select
              className="filter-select"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="PENDING">Pending Reviews (Under Review)</option>
              <option value="APPROVED">Approved Certificates</option>
              <option value="REJECTED">Rejected Evaluations</option>
              <option value="ALL">All Inspection History</option>
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>App Number</th>
                <th>Manufacturer</th>
                <th>Instrument</th>
                <th>Serial Number</th>
                <th>Lab Officer</th>
                <th>Calculation Result</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <EmptyState
                      title="No inspection reviews found"
                      description="No submitted laboratory sessions match the selected filter."
                    />
                  </td>
                </tr>
              ) : (
                filtered.map((app) => {
                  const sess = sessions.find(
                    (s) => s.applicationId === app.id || s.applicationNumber === app.applicationNumber
                  );
                  const isApproved = app.status === 'APPROVED';

                  return (
                    <tr key={app.id}>
                      <td>
                        <strong>{app.applicationNumber}</strong>
                      </td>
                      <td>{app.manufacturer}</td>
                      <td>{app.instrumentName} ({app.model})</td>
                      <td>
                        <code>{app.serialNumber}</code>
                      </td>
                      <td>{sess?.labAssistantName || 'Elena Rostova'}</td>
                      <td>
                        <StatusBadge status={sess?.overallResult || 'NOT_EVALUATED'} />
                      </td>
                      <td>
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="text-right">
                        <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                          <button
                            type="button"
                            className={`btn btn-sm ${isApproved ? 'btn-outline' : 'btn-primary'}`}
                            onClick={() => onOpenReview(app, sess)}
                          >
                            <span>{isApproved ? 'View Review' : 'Inspect & Decide'}</span>
                            <ArrowRight size={13} />
                          </button>
                          {isApproved && app.reportNumber && (
                            <button
                              type="button"
                              className="btn btn-sm btn-success"
                              onClick={() => onViewReport(app.reportNumber)}
                              title="View Official Certificate"
                            >
                              <FileCheck2 size={13} />
                              <span>Certificate</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
