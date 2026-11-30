import React from 'react';
import StatusBadge from '../../components/common/StatusBadge';
import {
  ArrowLeft,
  Download,
  Printer,
  FileCheck2,
  AlertCircle,
  Building2,
  Scale,
  Calendar,
  Clock,
  ShieldCheck,
} from 'lucide-react';

export default function ApplicationDetails({
  application,
  session,
  report,
  onBack,
  onOpenReportModal,
}) {
  if (!application) return null;

  const isApproved = application.status === 'APPROVED';

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={onBack}>
            <ArrowLeft size={14} />
            <span>Back to Applications</span>
          </button>
          <div>
            <h1>Application: {application.applicationNumber}</h1>
            <p>Instrument: {application.instrumentName} ({application.model})</p>
          </div>
        </div>

        <div className="page-actions">
          {isApproved && (
            <>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onOpenReportModal(report)}
              >
                <FileCheck2 size={16} />
                <span>View & Print Approved Report</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Details Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        <div>
          {/* Status Banner */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>
                  Evaluation Stage
                </span>
                <div style={{ marginTop: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <StatusBadge status={application.status} />
                  {isApproved && (
                    <span style={{ fontSize: '0.85rem', color: '#059669', fontWeight: 600 }}>
                      Official Certificate: {application.reportNumber}
                    </span>
                  )}
                </div>
              </div>

              {application.submittedAt && (
                <div style={{ textAlign: 'right', fontSize: '0.8rem', color: '#64748b' }}>
                  <div>Submitted on:</div>
                  <strong>{new Date(application.submittedAt).toLocaleDateString()}</strong>
                </div>
              )}
            </div>
          </div>

          {/* Instrument Specs */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card-header">
              <h3 className="card-title">
                <Scale size={18} color="#0d9488" />
                <span>Instrument Specifications</span>
              </h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', fontSize: '0.875rem' }}>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: '0.75rem' }}>Instrument Name</span>
                <strong>{application.instrumentName}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: '0.75rem' }}>Manufacturer</span>
                <strong>{application.manufacturer}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: '0.75rem' }}>Model Number</span>
                <strong>{application.model}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: '0.75rem' }}>Serial Number</span>
                <code>{application.serialNumber}</code>
              </div>
            </div>

            {application.notes && (
              <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
                <span style={{ color: '#64748b', display: 'block', fontSize: '0.75rem' }}>Application Notes</span>
                <p style={{ fontSize: '0.85rem', color: '#334155', marginTop: '0.2rem' }}>{application.notes}</p>
              </div>
            )}
          </div>

          {/* Inspector Review & Comments */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">
                <ShieldCheck size={18} color="#0d9488" />
                <span>Verification & Review Decision</span>
              </h3>
            </div>

            {session?.inspectorDecision ? (
              <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase' }}>Decision:</span>
                    <div style={{ marginTop: '0.2rem' }}>
                      <StatusBadge status={session.inspectorDecision} />
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: '0.8rem', color: '#64748b' }}>
                    <div>Reviewed by: <strong>{session.inspectorName}</strong></div>
                    <div>Date: {session.approvedAt ? new Date(session.approvedAt).toLocaleDateString() : 'N/A'}</div>
                  </div>
                </div>

                <div style={{ marginTop: '0.75rem', borderTop: '1px solid #e2e8f0', paddingTop: '0.5rem' }}>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Inspector Remarks:</span>
                  <p style={{ fontSize: '0.85rem', color: '#1e293b', fontStyle: 'italic', marginTop: '0.25rem' }}>
                    "{session.inspectorComments || 'No comments recorded.'}"
                  </p>
                </div>
              </div>
            ) : (
              <div style={{ padding: '1.5rem', textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
                <Clock size={24} style={{ margin: '0 auto 0.5rem auto', color: '#94a3b8' }} />
                <div>Pending Laboratory Completion & Inspector Review</div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>
                  Comments and certified reports will appear here once finalized by the inspectorate.
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Info */}
        <div>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ fontSize: '0.95rem', marginBottom: '0.5rem' }}>Lab Test Progress</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', padding: '0.4rem 0', borderBottom: '1px solid #f1f5f9' }}>
                <span>1. Accuracy of Indication:</span>
                <strong>{session?.tests?.accuracy?.result || 'Pending'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', padding: '0.4rem 0', borderBottom: '1px solid #f1f5f9' }}>
                <span>2. Repeatability:</span>
                <strong>{session?.tests?.repeatability?.result || 'Pending'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', padding: '0.4rem 0', borderBottom: '1px solid #f1f5f9' }}>
                <span>3. Eccentricity:</span>
                <strong>{session?.tests?.eccentricity?.result || 'Pending'}</strong>
              </div>
            </div>

            <div style={{ marginTop: '1.25rem', padding: '0.75rem', background: '#f8fafc', borderRadius: '6px', fontSize: '0.75rem', color: '#64748b' }}>
              Note: Laboratory observations and calculations are securely locked from manufacturer modification.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
