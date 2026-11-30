import React, { useState } from 'react';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Modal from '../../components/common/Modal';
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  AlertTriangle,
  FileCheck2,
  Scale,
  Calculator,
  User,
  Calendar,
  Layers,
  Repeat,
  Compass,
} from 'lucide-react';
import {
  saveTestSession,
  updateApplication,
  saveReport,
  generateReportNumber,
} from '../../services/storage';

export default function ReviewDetail({
  application,
  session,
  currentUser,
  onBack,
  refreshData,
  onToast,
  onViewReport,
}) {
  const [activeTab, setActiveTab] = useState('accuracy');
  const [comments, setComments] = useState(session?.inspectorComments || '');
  const [approvalConfirmOpen, setApprovalConfirmOpen] = useState(false);
  const [rejectionModalOpen, setRejectionModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  if (!application || !session) return null;

  const isAlreadyApproved = session.status === 'APPROVED' || application.status === 'APPROVED';
  const isAlreadyRejected = session.status === 'REJECTED' || application.status === 'REJECTED';

  const accuracy = session.tests?.accuracy;
  const repeatability = session.tests?.repeatability;
  const eccentricity = session.tests?.eccentricity;

  // Check if any test is NOT_EVALUATED
  const hasNotEvaluated =
    accuracy?.result === 'NOT_EVALUATED' ||
    repeatability?.result === 'NOT_EVALUATED' ||
    eccentricity?.result === 'NOT_EVALUATED';

  // Approve action
  const handleApprove = () => {
    // If not evaluated, require documented comment
    if (hasNotEvaluated && !comments.trim()) {
      onToast('A documented inspector comment is required when approving a session with NOT_EVALUATED results.', 'error');
      return;
    }

    const approvalDate = new Date().toISOString().split('T')[0];
    const reportNumber = session.reportNumber || generateReportNumber();

    const updatedSession = {
      ...session,
      status: 'APPROVED',
      approvedAt: new Date().toISOString(),
      inspectorName: currentUser?.name || 'Dr. Marcus Vance',
      inspectorId: currentUser?.id || 'USR-004',
      inspectorDecision: 'APPROVED',
      inspectorComments: comments.trim() || 'All evaluation criteria have been inspected and confirmed in compliance with statutory metrology tolerances.',
      reportNumber,
    };
    saveTestSession(updatedSession);

    // Update application
    updateApplication(application.id, {
      status: 'APPROVED',
      approvedAt: new Date().toISOString(),
      reportNumber,
    });

    // Generate Official Report record for manufacturer retrieval
    const newReport = {
      reportNumber,
      applicationId: application.id,
      applicationNumber: application.applicationNumber,
      sessionId: session.id,
      manufacturer: application.manufacturer,
      instrumentName: application.instrumentName,
      model: application.model,
      serialNumber: application.serialNumber,
      accuracyClass: application.accuracyClass || 'III',
      maxCapacity: application.maxCapacity || 30000,
      minCapacity: application.minCapacity || 20,
      verificationInterval: application.verificationInterval || 10,
      scaleInterval: application.scaleInterval || 10,
      testDate: session.startedAt?.split('T')[0] || application.applicationDate,
      approvalDate,
      labAssistant: session.labAssistantName || 'Elena Rostova',
      inspector: currentUser?.name || 'Dr. Marcus Vance',
      inspectorDecision: 'APPROVED',
      inspectorComments: updatedSession.inspectorComments,
      overallCalculationResult: session.overallResult || 'PASS',
      tests: session.tests,
    };
    saveReport(newReport);

    onToast(`Evaluation APPROVED! Certificate ${reportNumber} issued.`, 'success');
    refreshData();
    onBack();
  };

  // Reject action
  const handleReject = () => {
    if (!rejectionReason.trim()) {
      onToast('Please provide a mandatory reason for rejection.', 'error');
      return;
    }

    const updatedSession = {
      ...session,
      status: 'REJECTED',
      reviewedAt: new Date().toISOString(),
      inspectorName: currentUser?.name || 'Dr. Marcus Vance',
      inspectorId: currentUser?.id || 'USR-004',
      inspectorDecision: 'REJECTED',
      inspectorComments: rejectionReason.trim(),
    };
    saveTestSession(updatedSession);

    // Return to Lab Assistant for correction
    updateApplication(application.id, {
      status: 'REJECTED',
      rejectionReason: rejectionReason.trim(),
    });

    setRejectionModalOpen(false);
    onToast(`Evaluation REJECTED and returned to Lab Assistant for correction.`, 'info');
    refreshData();
    onBack();
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={onBack}>
            <ArrowLeft size={14} />
            <span>Back to Queue</span>
          </button>
          <div>
            <h1>Inspection Review: {application.applicationNumber}</h1>
            <p>{application.instrumentName} ({application.model}) • SN: {application.serialNumber}</p>
          </div>
        </div>

        <div className="page-actions">
          {!isAlreadyApproved && !isAlreadyRejected && (
            <>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => setRejectionModalOpen(true)}
              >
                <XCircle size={16} />
                <span>Reject Evaluation</span>
              </button>
              <button
                type="button"
                className="btn btn-success"
                onClick={() => setApprovalConfirmOpen(true)}
              >
                <CheckCircle size={16} />
                <span>Approve Evaluation</span>
              </button>
            </>
          )}

          {isAlreadyApproved && session.reportNumber && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onViewReport(session.reportNumber)}
            >
              <FileCheck2 size={16} />
              <span>View Issued Certificate</span>
            </button>
          )}
        </div>
      </div>

      {/* Warnings & Decision Badges */}
      {hasNotEvaluated && !isAlreadyApproved && (
        <div className="warning-banner">
          <AlertTriangle size={20} color="#d97706" style={{ flexShrink: 0 }} />
          <div>
            <strong>Inspector Warning:</strong> This evaluation session contains tests with a{' '}
            <code>NOT_EVALUATED</code> status. You may approve or reject this session based on statutory discretion,
            but a documented justification is required in the review remarks before approval.
          </div>
        </div>
      )}

      {/* Review Banner if already finalized */}
      {(isAlreadyApproved || isAlreadyRejected) && (
        <div
          style={{
            padding: '1rem',
            borderRadius: '6px',
            marginBottom: '1.5rem',
            background: isAlreadyApproved ? '#ecfdf5' : '#fef2f2',
            border: `1px solid ${isAlreadyApproved ? '#a7f3d0' : '#fecaca'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 600, color: '#64748b' }}>
              Final Inspector Determination:
            </span>
            <div style={{ marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <StatusBadge status={session.inspectorDecision || application.status} />
              <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>
                by {session.inspectorName} on {session.approvedAt ? new Date(session.approvedAt).toLocaleDateString() : 'N/A'}
              </span>
            </div>
            {session.inspectorComments && (
              <p style={{ marginTop: '0.4rem', fontSize: '0.85rem', color: '#334155', fontStyle: 'italic' }}>
                "{session.inspectorComments}"
              </p>
            )}
          </div>
        </div>
      )}

      {/* Main Review Section: Metadata & Test Observations */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div>
          {/* Instrument Specs Card */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card-header">
              <h3 className="card-title">
                <Scale size={18} color="#0d9488" />
                <span>Instrument & Filing Details</span>
              </h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', fontSize: '0.85rem' }}>
              <div>
                <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block' }}>Manufacturer</span>
                <strong>{application.manufacturer}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block' }}>Model</span>
                <strong>{application.model}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block' }}>Serial Number</span>
                <code>{application.serialNumber}</code>
              </div>
              <div>
                <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block' }}>Class</span>
                <strong>Class {application.accuracyClass || 'III'}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block' }}>Capacity (Max / Min)</span>
                <strong>{application.maxCapacity || 30000} g / {application.minCapacity || 20} g</strong>
              </div>
              <div>
                <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block' }}>Intervals (e / d)</span>
                <strong>e={application.verificationInterval || 10} g / d={application.scaleInterval || 10} g</strong>
              </div>
            </div>
          </div>

          {/* Test Observations & Calculation Breakdown Tabs */}
          <div className="card">
            <div className="tabs-header">
              <button
                type="button"
                className={`tab-btn ${activeTab === 'accuracy' ? 'active' : ''}`}
                onClick={() => setActiveTab('accuracy')}
              >
                <Layers size={16} />
                <span>1. Accuracy of Indication</span>
                <StatusBadge status={accuracy?.result || 'Pending'} />
              </button>

              <button
                type="button"
                className={`tab-btn ${activeTab === 'repeatability' ? 'active' : ''}`}
                onClick={() => setActiveTab('repeatability')}
              >
                <Repeat size={16} />
                <span>2. Repeatability</span>
                <StatusBadge status={repeatability?.result || 'Pending'} />
              </button>

              <button
                type="button"
                className={`tab-btn ${activeTab === 'eccentricity' ? 'active' : ''}`}
                onClick={() => setActiveTab('eccentricity')}
              >
                <Compass size={16} />
                <span>3. Eccentricity</span>
                <StatusBadge status={eccentricity?.result || 'Pending'} />
              </button>
            </div>

            {/* TAB 1: ACCURACY */}
            {activeTab === 'accuracy' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <div className="calc-formula-tag">{accuracy?.formulaName || 'Error = Indication - Reference Load; Absolute Error = |Error|'}</div>
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                    Tolerance Limit: <strong>± {accuracy?.tolerance || 5} g</strong>
                  </span>
                </div>

                <div className="table-responsive" style={{ marginBottom: '1rem' }}>
                  <table className="data-table" style={{ fontSize: '0.8rem' }}>
                    <thead>
                      <tr>
                        <th>Seq</th>
                        <th>Condition</th>
                        <th>Ref Load</th>
                        <th>Indication</th>
                        <th>Error</th>
                        <th>Abs Error</th>
                        <th>Limit</th>
                        <th>Result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(accuracy?.observations || []).map((o, i) => (
                        <tr key={i}>
                          <td>{o.seq || i + 1}</td>
                          <td>{o.condition}</td>
                          <td>{o.referenceLoad} g</td>
                          <td>{o.indication} g</td>
                          <td>{o.error !== null ? `${o.error >= 0 ? '+' : ''}${o.error} g` : 'N/A'}</td>
                          <td>{o.absError !== null ? `${o.absError} g` : 'N/A'}</td>
                          <td>±{accuracy?.tolerance || 5} g</td>
                          <td>
                            <StatusBadge status={o.pass ? 'PASS' : o.status || 'FAIL'} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '6px', fontSize: '0.8rem' }}>
                  <strong>Evaluation Steps:</strong>
                  <ul className="calc-step-list" style={{ marginTop: '0.35rem' }}>
                    {(accuracy?.steps || []).map((s, idx) => (
                      <li key={idx} className="calc-step-item">{s}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* TAB 2: REPEATABILITY */}
            {activeTab === 'repeatability' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <div className="calc-formula-tag">{repeatability?.formulaName || 'Range = Max Indication - Min Indication'}</div>
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                    Max Range Limit: <strong>&le; {repeatability?.maxRangeLimit || 10} g</strong>
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                  {/* Series 50% */}
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '6px', padding: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <strong>50% Capacity (15000 g)</strong>
                      <StatusBadge status={repeatability?.series50?.pass ? 'PASS' : repeatability?.series50?.status || 'FAIL'} />
                    </div>
                    <table className="data-table" style={{ fontSize: '0.775rem' }}>
                      <thead>
                        <tr>
                          <th>Rep</th>
                          <th>Ref Load</th>
                          <th>Indication</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(repeatability?.series50?.readings || []).map((r, i) => (
                          <tr key={i}>
                            <td>Rep {r.rep || i + 1}</td>
                            <td>{r.referenceLoad} g</td>
                            <td>{r.indication} g</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.775rem', color: '#475569' }}>
                      Range: <strong>{repeatability?.series50?.range ?? 'N/A'} g</strong> (Max: {repeatability?.series50?.max} g, Min: {repeatability?.series50?.min} g)
                    </div>
                  </div>

                  {/* Series Near Max */}
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '6px', padding: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <strong>Near Maximum (20000 g)</strong>
                      <StatusBadge status={repeatability?.seriesNearMax?.pass ? 'PASS' : repeatability?.seriesNearMax?.status || 'FAIL'} />
                    </div>
                    <table className="data-table" style={{ fontSize: '0.775rem' }}>
                      <thead>
                        <tr>
                          <th>Rep</th>
                          <th>Ref Load</th>
                          <th>Indication</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(repeatability?.seriesNearMax?.readings || []).map((r, i) => (
                          <tr key={i}>
                            <td>Rep {r.rep || i + 1}</td>
                            <td>{r.referenceLoad} g</td>
                            <td>{r.indication} g</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.775rem', color: '#475569' }}>
                      Range: <strong>{repeatability?.seriesNearMax?.range ?? 'N/A'} g</strong> (Max: {repeatability?.seriesNearMax?.max} g, Min: {repeatability?.seriesNearMax?.min} g)
                    </div>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '6px', fontSize: '0.8rem' }}>
                  <strong>Evaluation Steps:</strong>
                  <ul className="calc-step-list" style={{ marginTop: '0.35rem' }}>
                    {(repeatability?.steps || []).map((s, idx) => (
                      <li key={idx} className="calc-step-item">{s}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* TAB 3: ECCENTRICITY */}
            {activeTab === 'eccentricity' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <div className="calc-formula-tag">{eccentricity?.formulaName || 'Eccentricity Difference = Max Indication - Min Indication'}</div>
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                    Difference Limit: <strong>&le; {eccentricity?.maxDifferenceLimit || 10} g</strong>
                  </span>
                </div>

                <div className="table-responsive" style={{ marginBottom: '1rem' }}>
                  <table className="data-table" style={{ fontSize: '0.8rem' }}>
                    <thead>
                      <tr>
                        <th>Position</th>
                        <th>Platform Location</th>
                        <th>Ref Load</th>
                        <th>Indication</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(eccentricity?.readings || []).map((r, i) => (
                        <tr key={i}>
                          <td><strong>{r.position}</strong></td>
                          <td>{r.label || r.position}</td>
                          <td>{r.referenceLoad} g</td>
                          <td>{r.indication} g</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '0.75rem', marginBottom: '1rem', fontSize: '0.85rem' }}>
                  Max: <strong>{eccentricity?.max ?? 'N/A'} g</strong> • Min: <strong>{eccentricity?.min ?? 'N/A'} g</strong> • Difference: <strong>{eccentricity?.difference ?? 'N/A'} g</strong> (Limit: &le; {eccentricity?.maxDifferenceLimit || 10} g)
                </div>

                <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '6px', fontSize: '0.8rem' }}>
                  <strong>Evaluation Steps:</strong>
                  <ul className="calc-step-list" style={{ marginTop: '0.35rem' }}>
                    {(eccentricity?.steps || []).map((s, idx) => (
                      <li key={idx} className="calc-step-item">{s}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Review Sign-off & Comments */}
        <div>
          <div className="card">
            <h3 className="card-title" style={{ marginBottom: '1rem' }}>
              Inspector Determination
            </h3>

            <div style={{ marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'block', marginBottom: '0.25rem' }}>
                Overall Calculation Result:
              </span>
              <StatusBadge status={session.overallResult || 'NOT_EVALUATED'} />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'block', marginBottom: '0.25rem' }}>
                Testing Lab Assistant:
              </span>
              <strong>{session.labAssistantName || 'Elena Rostova'}</strong>
            </div>

            {!isAlreadyApproved && !isAlreadyRejected ? (
              <div>
                <label className="form-label" style={{ marginTop: '1rem' }}>
                  Inspector Comments & Attestation Remarks
                  {hasNotEvaluated && <span className="required-star">* (Required for NOT_EVALUATED)</span>}
                </label>
                <textarea
                  className="form-control"
                  rows={4}
                  placeholder="Enter official review remarks, compliance statements, or justification..."
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                />

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1.25rem' }}>
                  <button
                    type="button"
                    className="btn btn-success"
                    style={{ width: '100%' }}
                    onClick={() => setApprovalConfirmOpen(true)}
                  >
                    <CheckCircle size={16} />
                    <span>Approve Evaluation</span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-danger"
                    style={{ width: '100%' }}
                    onClick={() => setRejectionModalOpen(true)}
                  >
                    <XCircle size={16} />
                    <span>Reject Evaluation</span>
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '6px', fontSize: '0.825rem' }}>
                <strong>Review History:</strong>
                <p style={{ marginTop: '0.35rem', color: '#334155' }}>
                  Decision: <strong>{session.inspectorDecision}</strong>
                </p>
                <p style={{ marginTop: '0.2rem', color: '#64748b' }}>
                  By: {session.inspectorName} ({session.approvedAt || session.reviewedAt || 'Recorded'})
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Approval Confirmation Dialog */}
      <ConfirmDialog
        isOpen={approvalConfirmOpen}
        onClose={() => setApprovalConfirmOpen(false)}
        onConfirm={handleApprove}
        title="Confirm Evaluation Approval"
        type="success"
        confirmText="Yes, Issue Approval & Certificate"
      >
        <div>
          <p style={{ fontSize: '0.85rem', color: '#334155', marginBottom: '0.5rem' }}>
            Approving this evaluation will generate an official metrological verification certificate with a unique report number and QR code for the manufacturer.
          </p>
          {hasNotEvaluated && (
            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', padding: '0.65rem', borderRadius: '4px', color: '#92400e', fontSize: '0.8rem' }}>
              Note: This session has <strong>NOT_EVALUATED</strong> test results. Your comments will serve as the official statutory waiver/attestation.
            </div>
          )}
        </div>
      </ConfirmDialog>

      {/* Rejection Modal with Mandatory Reason */}
      <Modal
        isOpen={rejectionModalOpen}
        onClose={() => setRejectionModalOpen(false)}
        title="Reject Evaluation & Request Correction"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setRejectionModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleReject}
            >
              Confirm Rejection & Return
            </button>
          </>
        }
      >
        <div>
          <p style={{ fontSize: '0.85rem', color: '#475569', marginBottom: '1rem' }}>
            The application will be marked as <strong>REJECTED</strong> and returned to the Lab Assistant for correction, additional readings, and resubmission.
          </p>
          <div className="form-group">
            <label className="form-label">
              Reason for Rejection <span className="required-star">*</span>
            </label>
            <textarea
              className="form-control"
              rows={4}
              placeholder="Specify defects, missing observation rows, tolerance violations, or reasons for rejection..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              required
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
