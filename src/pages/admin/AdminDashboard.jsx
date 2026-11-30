import React from 'react';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import {
  FileSpreadsheet,
  Building2,
  Scale,
  Clock,
  Send,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from 'lucide-react';

export default function AdminDashboard({
  applications = [],
  manufacturers = [],
  instruments = [],
  setActiveTab,
}) {
  const totalApps = applications.length;
  const totalMfrs = manufacturers.length;
  const totalInsts = instruments.length;

  const pendingCount = applications.filter((a) => a.status === 'DRAFT' || a.status === 'IN_PROGRESS').length;
  const submittedCount = applications.filter((a) => a.status === 'SUBMITTED' || a.status === 'UNDER_REVIEW').length;
  const approvedCount = applications.filter((a) => a.status === 'APPROVED').length;
  const rejectedCount = applications.filter((a) => a.status === 'REJECTED').length;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">
          <h1>System Overview & Laboratory Metrics</h1>
          <p>Real-time metrology instrumentation pipeline and compliance summary</p>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="stat-grid">
        <StatCard
          label="Total Applications"
          value={totalApps}
          icon={FileSpreadsheet}
          accent="teal"
          helper="Total files logged"
        />
        <StatCard
          label="Registered Mfrs"
          value={totalMfrs}
          icon={Building2}
          accent="blue"
          helper="Approved manufacturers"
        />
        <StatCard
          label="Instruments"
          value={totalInsts}
          icon={Scale}
          accent="purple"
          helper="Configured scales"
        />
        <StatCard
          label="Pending Tests"
          value={pendingCount}
          icon={Clock}
          accent="amber"
          helper="Drafts or in progress"
        />
        <StatCard
          label="Submitted Evals"
          value={submittedCount}
          icon={Send}
          accent="blue"
          helper="Awaiting inspection"
        />
        <StatCard
          label="Approved Evals"
          value={approvedCount}
          icon={CheckCircle2}
          accent="green"
          helper="Certificates issued"
        />
        <StatCard
          label="Rejected Evals"
          value={rejectedCount}
          icon={XCircle}
          accent="red"
          helper="Returned for correction"
        />
      </div>

      {/* Recent Applications Pipeline */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">Recent Instrument Evaluation Filings</h3>
            <p className="card-description">Live tracking of NAWI submissions and certification stages</p>
          </div>
          <div className="page-actions">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setActiveTab('instruments')}
            >
              <span>Manage Instruments</span>
              <ArrowRight size={14} />
            </button>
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
                <th>Evaluation Status</th>
                <th>Report #</th>
              </tr>
            </thead>
            <tbody>
              {applications.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center" style={{ padding: '2rem' }}>
                    No evaluation applications logged yet.
                  </td>
                </tr>
              ) : (
                applications.slice(0, 5).map((app) => (
                  <tr key={app.id}>
                    <td>
                      <strong>{app.applicationNumber}</strong>
                    </td>
                    <td>{app.manufacturer}</td>
                    <td>{app.instrumentName}</td>
                    <td>
                      <code>{app.serialNumber}</code>
                    </td>
                    <td>{app.applicationDate}</td>
                    <td>
                      <StatusBadge status={app.status} />
                    </td>
                    <td>
                      {app.reportNumber ? (
                        <span style={{ fontWeight: 600, color: '#0d9488' }}>
                          {app.reportNumber}
                        </span>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
