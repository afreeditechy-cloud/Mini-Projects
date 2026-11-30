import React, { useState } from 'react';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import {
  FlaskConical,
  Clock,
  PlayCircle,
  CheckCircle2,
  Send,
  Search,
  ArrowRight,
} from 'lucide-react';

export default function LabDashboard({
  applications = [],
  sessions = [],
  onSelectApplication,
}) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');

  // Filter lab-relevant applications (submitted by manufacturers, in progress, or rejected back for correction)
  const labApps = applications.filter((a) => a.status !== 'DRAFT');

  const pendingTests = labApps.filter((a) => a.status === 'SUBMITTED').length;
  const inProgressTests = labApps.filter((a) => a.status === 'IN_PROGRESS' || a.status === 'REJECTED').length;
  const submittedSessions = labApps.filter((a) => a.status === 'UNDER_REVIEW').length;
  const completedApproved = labApps.filter((a) => a.status === 'APPROVED').length;

  const filtered = labApps.filter((app) => {
    const matchesSearch =
      app.applicationNumber?.toLowerCase().includes(search.toLowerCase()) ||
      app.instrumentName?.toLowerCase().includes(search.toLowerCase()) ||
      app.serialNumber?.toLowerCase().includes(search.toLowerCase()) ||
      app.manufacturer?.toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      filter === 'ALL' ||
      (filter === 'PENDING' && app.status === 'SUBMITTED') ||
      (filter === 'IN_PROGRESS' && (app.status === 'IN_PROGRESS' || app.status === 'REJECTED')) ||
      (filter === 'SUBMITTED' && app.status === 'UNDER_REVIEW') ||
      (filter === 'APPROVED' && app.status === 'APPROVED');
    return matchesSearch && matchesFilter;
  });

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">
          <h1>Laboratory Testing Workspace</h1>
          <p>Execute metrological evaluations: Accuracy of Indication, Repeatability, and Eccentricity</p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="stat-grid">
        <StatCard
          label="Assigned Queue"
          value={labApps.length}
          icon={FlaskConical}
          accent="teal"
          helper="Total test applications"
        />
        <StatCard
          label="Pending Tests"
          value={pendingTests}
          icon={Clock}
          accent="amber"
          helper="Awaiting test start"
        />
        <StatCard
          label="In Progress"
          value={inProgressTests}
          icon={PlayCircle}
          accent="blue"
          helper="Under active test"
        />
        <StatCard
          label="Submitted to Insp"
          value={submittedSessions}
          icon={Send}
          accent="purple"
          helper="Awaiting approval"
        />
        <StatCard
          label="Approved / Done"
          value={completedApproved}
          icon={CheckCircle2}
          accent="green"
          helper="Finalized tests"
        />
      </div>

      {/* Applications Table */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">Laboratory Test Applications</h3>
            <p className="card-description">Select an instrument filing to begin or resume laboratory evaluations</p>
          </div>
        </div>

        {/* Filters */}
        <div className="filter-bar" style={{ padding: '0 0.5rem' }}>
          <div className="search-box">
            <Search size={16} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search by app #, instrument, serial, manufacturer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label style={{ fontSize: '0.8rem', color: '#64748b' }}>Filter Stage:</label>
            <select
              className="filter-select"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="ALL">All Applications</option>
              <option value="PENDING">Pending Initial Test</option>
              <option value="IN_PROGRESS">In Progress / Resubmission</option>
              <option value="SUBMITTED">Submitted to Inspector</option>
              <option value="APPROVED">Approved by Inspector</option>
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
                <th>Filing Date</th>
                <th>Lab Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      title="No laboratory evaluations found"
                      description="No applications in the queue match your criteria."
                    />
                  </td>
                </tr>
              ) : (
                filtered.map((app) => {
                  const sess = sessions.find((s) => s.applicationId === app.id || s.applicationNumber === app.applicationNumber);
                  const isUnderReview = app.status === 'UNDER_REVIEW';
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
                      <td>{app.applicationDate}</td>
                      <td>
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="text-right">
                        <button
                          type="button"
                          className={`btn btn-sm ${isApproved ? 'btn-outline' : isUnderReview ? 'btn-secondary' : 'btn-primary'}`}
                          onClick={() => onSelectApplication(app, sess)}
                        >
                          <span>{isApproved ? 'View Completed Test' : isUnderReview ? 'Inspect Submission' : 'Conduct Evaluation'}</span>
                          <ArrowRight size={14} />
                        </button>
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
