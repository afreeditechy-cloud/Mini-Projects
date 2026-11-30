import React from 'react';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import {
  FileSpreadsheet,
  FileEdit,
  Send,
  CheckCircle2,
  XCircle,
  Plus,
  ArrowRight,
  Printer,
} from 'lucide-react';

export default function ManufacturerDashboard({
  applications = [],
  reports = [],
  onOpenNewModal,
  onViewDetails,
  onOpenReportModal,
  setActiveTab,
}) {
  const total = applications.length;
  const drafts = applications.filter((a) => a.status === 'DRAFT').length;
  const submitted = applications.filter((a) => a.status === 'SUBMITTED' || a.status === 'IN_PROGRESS' || a.status === 'UNDER_REVIEW').length;
  const approved = applications.filter((a) => a.status === 'APPROVED').length;
  const rejected = applications.filter((a) => a.status === 'REJECTED').length;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">
          <h1>Manufacturer Workspace</h1>
          <p>Submit scale models for NAWI verification, track testing progress, and retrieve certified reports</p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={onOpenNewModal}>
            <Plus size={16} />
            <span>New Application</span>
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="stat-grid">
        <StatCard
          label="Total Applications"
          value={total}
          icon={FileSpreadsheet}
          accent="teal"
          helper="All registered filings"
        />
        <StatCard
          label="Draft Applications"
          value={drafts}
          icon={FileEdit}
          accent="purple"
          helper="Unsubmitted drafts"
        />
        <StatCard
          label="Submitted / In Lab"
          value={submitted}
          icon={Send}
          accent="blue"
          helper="Under active evaluation"
        />
        <StatCard
          label="Approved Evaluations"
          value={approved}
          icon={CheckCircle2}
          accent="green"
          helper="Certificates issued"
        />
        <StatCard
          label="Rejected Filings"
          value={rejected}
          icon={XCircle}
          accent="red"
          helper="Requires resubmission"
        />
      </div>

      {/* Recent Filings */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">Recent Submissions & Verifications</h3>
            <p className="card-description">Live status of your instruments submitted to the laboratory</p>
          </div>
          <div className="page-actions">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setActiveTab('applications')}
            >
              <span>View All Applications</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>App Number</th>
                <th>Instrument</th>
                <th>Serial Number</th>
                <th>Filing Date</th>
                <th>Status</th>
                <th>Certificate #</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center" style={{ padding: '2rem' }}>
                    No applications created yet. Click "New Application" to get started.
                  </td>
                </tr>
              ) : (
                applications.slice(0, 5).map((app) => {
                  const report = reports.find((r) => r.applicationId === app.id || r.applicationNumber === app.applicationNumber);
                  const isApproved = app.status === 'APPROVED';

                  return (
                    <tr key={app.id}>
                      <td>
                        <strong>{app.applicationNumber}</strong>
                      </td>
                      <td>{app.instrumentName} ({app.model})</td>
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
                      <td className="text-right">
                        <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => onViewDetails(app)}
                          >
                            Details
                          </button>
                          {isApproved && report && (
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              onClick={() => onOpenReportModal(report)}
                            >
                              <Printer size={13} />
                              <span>Report</span>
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
