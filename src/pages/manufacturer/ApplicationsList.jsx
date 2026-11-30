import React, { useState } from 'react';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import { Plus, Search, Eye, FileText, Send, Printer, Download } from 'lucide-react';
import { updateApplication } from '../../services/storage';

export default function ApplicationsList({
  applications,
  reports,
  onOpenNewModal,
  onViewDetails,
  onOpenReportModal,
  refreshData,
  onToast,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filtered = applications.filter((app) => {
    const matchesSearch =
      app.applicationNumber?.toLowerCase().includes(search.toLowerCase()) ||
      app.instrumentName?.toLowerCase().includes(search.toLowerCase()) ||
      app.model?.toLowerCase().includes(search.toLowerCase()) ||
      app.serialNumber?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSubmitDraft = (app) => {
    updateApplication(app.id, {
      status: 'SUBMITTED',
      submittedAt: new Date().toISOString(),
    });
    onToast(`Application ${app.applicationNumber} submitted to laboratory!`, 'success');
    refreshData();
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">
          <h1>Evaluation Applications</h1>
          <p>Manage and track all NAWI metrology certification filings</p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={onOpenNewModal}>
            <Plus size={16} />
            <span>New Application</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="filter-bar">
        <div className="search-box">
          <Search size={16} color="#94a3b8" />
          <input
            type="text"
            placeholder="Search by app #, instrument, model, serial..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label style={{ fontSize: '0.8rem', color: '#64748b' }}>Status:</label>
          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="table-responsive">
        <table className="data-table">
          <thead>
            <tr>
              <th>Application #</th>
              <th>Instrument</th>
              <th>Model</th>
              <th>Serial Number</th>
              <th>Filing Date</th>
              <th>Status</th>
              <th>Certificate #</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8}>
                  <EmptyState
                    title="No applications found"
                    description="Create a new evaluation application to submit your instrument for verification."
                    actionLabel="Create Application"
                    onAction={onOpenNewModal}
                  />
                </td>
              </tr>
            ) : (
              filtered.map((app) => {
                const report = reports.find((r) => r.applicationId === app.id || r.applicationNumber === app.applicationNumber);
                const isApproved = app.status === 'APPROVED';
                const isDraft = app.status === 'DRAFT';

                return (
                  <tr key={app.id}>
                    <td>
                      <strong>{app.applicationNumber}</strong>
                    </td>
                    <td>{app.instrumentName}</td>
                    <td>{app.model}</td>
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
                          title="View Application Details"
                        >
                          <Eye size={13} />
                          <span>View</span>
                        </button>

                        {isDraft && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => handleSubmitDraft(app)}
                            title="Submit to Laboratory"
                          >
                            <Send size={13} />
                            <span>Submit</span>
                          </button>
                        )}

                        {isApproved && report && (
                          <button
                            type="button"
                            className="btn btn-success btn-sm"
                            onClick={() => onOpenReportModal(report)}
                            title="View / Print Approved Certificate"
                          >
                            <Printer size={13} />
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
  );
}
