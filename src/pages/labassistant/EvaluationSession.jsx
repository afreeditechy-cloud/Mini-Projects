import React, { useState, useEffect } from 'react';
import AccuracyTestForm from './AccuracyTestForm';
import RepeatabilityTestForm from './RepeatabilityTestForm';
import EccentricityTestForm from './EccentricityTestForm';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import StatusBadge from '../../components/common/StatusBadge';
import {
  calculateAccuracy,
  calculateRepeatability,
  calculateEccentricity,
  computeOverallResult,
} from '../../services/calculations';
import {
  saveTestSession,
  updateApplication,
  getActiveReferenceWeights,
} from '../../services/storage';
import {
  ArrowLeft,
  Save,
  Send,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Layers,
  Repeat,
  Compass,
} from 'lucide-react';

export default function EvaluationSession({
  application,
  existingSession,
  acceptanceLimits,
  currentUser,
  onBack,
  onToast,
  refreshData,
}) {
  const [activeTab, setActiveTab] = useState('accuracy'); // 'accuracy' | 'repeatability' | 'eccentricity'
  const isLocked = existingSession?.status === 'SUBMITTED' || existingSession?.status === 'APPROVED';

  // Active reference weights for dropdowns
  const [activeWeights, setActiveWeights] = useState([]);

  useEffect(() => {
    setActiveWeights(getActiveReferenceWeights());
  }, []);

  // --- 1. ACCURACY STATE ---
  const [accuracyObs, setAccuracyObs] = useState(
    existingSession?.tests?.accuracy?.observations || [
      { seq: 1, condition: 'ZERO', weightId: '', referenceLoad: 0, quantity: 1, indication: '', unit: 'g' },
      { seq: 2, condition: 'INCREASING', weightId: 'WT-001', referenceLoad: 1000, quantity: 1, indication: '', unit: 'g' },
      { seq: 3, condition: 'INCREASING', weightId: 'WT-DEMO-005', referenceLoad: 5000, quantity: 1, indication: '', unit: 'g' },
      { seq: 4, condition: 'INCREASING', weightId: 'WT-DEMO-010', referenceLoad: 10000, quantity: 1, indication: '', unit: 'g' },
      { seq: 5, condition: 'INCREASING', weightId: 'WT-DEMO-020', referenceLoad: 20000, quantity: 1, indication: '', unit: 'g' },
    ]
  );
  const [accuracyResult, setAccuracyResult] = useState(existingSession?.tests?.accuracy || null);

  // --- 2. REPEATABILITY STATE ---
  const [repSeries50, setRepSeries50] = useState(
    existingSession?.tests?.repeatability?.series50?.readings || [
      { rep: 1, weightId: 'WT-DEMO-010', referenceLoad: 15000, indication: '', unit: 'g' },
      { rep: 2, weightId: 'WT-DEMO-010', referenceLoad: 15000, indication: '', unit: 'g' },
      { rep: 3, weightId: 'WT-DEMO-010', referenceLoad: 15000, indication: '', unit: 'g' },
      { rep: 4, weightId: 'WT-DEMO-010', referenceLoad: 15000, indication: '', unit: 'g' },
      { rep: 5, weightId: 'WT-DEMO-010', referenceLoad: 15000, indication: '', unit: 'g' },
    ]
  );

  const [repSeriesNearMax, setRepSeriesNearMax] = useState(
    existingSession?.tests?.repeatability?.seriesNearMax?.readings || [
      { rep: 1, weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: '', unit: 'g' },
      { rep: 2, weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: '', unit: 'g' },
      { rep: 3, weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: '', unit: 'g' },
      { rep: 4, weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: '', unit: 'g' },
      { rep: 5, weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: '', unit: 'g' },
    ]
  );
  const [repeatabilityResult, setRepeatabilityResult] = useState(existingSession?.tests?.repeatability || null);

  // --- 3. ECCENTRICITY STATE ---
  const [eccReadings, setEccReadings] = useState(
    existingSession?.tests?.eccentricity?.readings || [
      { position: 'FL', label: 'Front Left', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: '', unit: 'g' },
      { position: 'FR', label: 'Front Right', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: '', unit: 'g' },
      { position: 'RL', label: 'Rear Left', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: '', unit: 'g' },
      { position: 'RR', label: 'Rear Right', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: '', unit: 'g' },
    ]
  );
  const [eccentricityResult, setEccentricityResult] = useState(existingSession?.tests?.eccentricity || null);

  // Submission confirmation dialogs
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);

  // --- CALCULATION HANDLERS ---
  const handleCalcAccuracy = () => {
    const res = calculateAccuracy(accuracyObs, acceptanceLimits.accuracyTolerance);
    setAccuracyResult(res);
    onToast(`Accuracy calculation completed: ${res.status}`, res.status === 'PASS' ? 'success' : res.status === 'FAIL' ? 'error' : 'warning');
    return res;
  };

  const handleCalcRepeatability = () => {
    const res = calculateRepeatability(repSeries50, repSeriesNearMax, acceptanceLimits.repeatabilityMaxRange);
    setRepeatabilityResult(res);
    onToast(`Repeatability calculation completed: ${res.status}`, res.status === 'PASS' ? 'success' : res.status === 'FAIL' ? 'error' : 'warning');
    return res;
  };

  const handleCalcEccentricity = () => {
    const res = calculateEccentricity(eccReadings, acceptanceLimits.eccentricityMaxDifference);
    setEccentricityResult(res);
    onToast(`Eccentricity calculation completed: ${res.status}`, res.status === 'PASS' ? 'success' : res.status === 'FAIL' ? 'error' : 'warning');
    return res;
  };

  // Build current session payload
  const buildCurrentSessionData = (targetStatus = 'IN_PROGRESS') => {
    // Run current evaluations if not calculated yet
    const acc = accuracyResult || calculateAccuracy(accuracyObs, acceptanceLimits.accuracyTolerance);
    const rep = repeatabilityResult || calculateRepeatability(repSeries50, repSeriesNearMax, acceptanceLimits.repeatabilityMaxRange);
    const ecc = eccentricityResult || calculateEccentricity(eccReadings, acceptanceLimits.eccentricityMaxDifference);

    const overall = computeOverallResult(acc.status, rep.status, ecc.status);

    return {
      id: existingSession?.id || `SESS-${Date.now()}`,
      applicationId: application.id,
      applicationNumber: application.applicationNumber,
      instrumentId: application.instrumentId,
      instrumentName: application.instrumentName,
      serialNumber: application.serialNumber,
      labAssistantName: currentUser?.name || 'Lab Assistant',
      labAssistantId: currentUser?.id || 'USR-003',
      status: targetStatus,
      startedAt: existingSession?.startedAt || new Date().toISOString(),
      submittedAt: targetStatus === 'SUBMITTED' ? new Date().toISOString() : existingSession?.submittedAt || null,
      tests: {
        accuracy: {
          ...acc,
          completed: true,
          observations: accuracyObs,
          result: acc.status,
        },
        repeatability: {
          ...rep,
          completed: true,
          result: rep.status,
          series50: {
            ...rep.series50,
            readings: repSeries50,
          },
          seriesNearMax: {
            ...rep.seriesNearMax,
            readings: repSeriesNearMax,
          },
        },
        eccentricity: {
          ...ecc,
          completed: true,
          result: ecc.status,
          readings: eccReadings,
        },
      },
      overallResult: overall,
    };
  };

  // Save Progress (Draft)
  const handleSaveProgress = () => {
    const sessionData = buildCurrentSessionData('IN_PROGRESS');
    saveTestSession(sessionData);

    if (application.status === 'SUBMITTED') {
      updateApplication(application.id, { status: 'IN_PROGRESS' });
    }

    onToast('Laboratory observations and calculations saved.', 'success');
    refreshData();
  };

  // Pre-Submission Check
  const handleInitiateSubmit = () => {
    // Perform fresh calculation check
    const acc = accuracyResult || calculateAccuracy(accuracyObs, acceptanceLimits.accuracyTolerance);
    const rep = repeatabilityResult || calculateRepeatability(repSeries50, repSeriesNearMax, acceptanceLimits.repeatabilityMaxRange);
    const ecc = eccentricityResult || calculateEccentricity(eccReadings, acceptanceLimits.eccentricityMaxDifference);

    setAccuracyResult(acc);
    setRepeatabilityResult(rep);
    setEccentricityResult(ecc);

    setSubmitDialogOpen(true);
  };

  // Final Submit
  const handleConfirmSubmit = () => {
    const finalSession = buildCurrentSessionData('SUBMITTED');
    saveTestSession(finalSession);

    // Update application to UNDER_REVIEW
    updateApplication(application.id, {
      status: 'UNDER_REVIEW',
      sessionSubmittedAt: new Date().toISOString(),
    });

    onToast(`Evaluation session for ${application.applicationNumber} submitted to Inspector!`, 'success');
    refreshData();
    onBack();
  };

  // Check if any test is NOT_EVALUATED
  const hasNotEvaluated =
    (accuracyResult?.status || 'NOT_EVALUATED') === 'NOT_EVALUATED' ||
    (repeatabilityResult?.status || 'NOT_EVALUATED') === 'NOT_EVALUATED' ||
    (eccentricityResult?.status || 'NOT_EVALUATED') === 'NOT_EVALUATED';

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={onBack}>
            <ArrowLeft size={14} />
            <span>Back</span>
          </button>
          <div>
            <h1>NAWI Evaluation: {application.instrumentName}</h1>
            <p>
              App #{application.applicationNumber} • Serial: {application.serialNumber} • Class {application.accuracyClass || 'III'}
            </p>
          </div>
        </div>

        <div className="page-actions">
          {!isLocked ? (
            <>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleSaveProgress}
              >
                <Save size={16} />
                <span>Save Progress</span>
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleInitiateSubmit}
              >
                <Send size={16} />
                <span>Submit Evaluation Session</span>
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#ecfdf5', padding: '0.4rem 0.8rem', borderRadius: '6px', border: '1px solid #a7f3d0' }}>
              <CheckCircle2 size={16} color="#059669" />
              <span style={{ fontSize: '0.825rem', color: '#047857', fontWeight: 600 }}>
                Session Locked & Submitted to Inspector
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Lock banner if submitted */}
      {isLocked && (
        <div className="warning-banner" style={{ background: '#f0fdf4', borderColor: '#bbf7d0', color: '#166534' }}>
          <CheckCircle2 size={18} color="#15803d" />
          <div>
            <strong>Session Submitted:</strong> Observations and calculations are locked against ordinary editing.
            The evaluation is currently under review by the Inspectorate.
          </div>
        </div>
      )}

      {/* Test Tabs */}
      <div className="tabs-header">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'accuracy' ? 'active' : ''}`}
          onClick={() => setActiveTab('accuracy')}
        >
          <Layers size={16} />
          <span>1. Accuracy of Indication</span>
          <StatusBadge status={accuracyResult?.status || 'Pending'} />
        </button>

        <button
          type="button"
          className={`tab-btn ${activeTab === 'repeatability' ? 'active' : ''}`}
          onClick={() => setActiveTab('repeatability')}
        >
          <Repeat size={16} />
          <span>2. Repeatability</span>
          <StatusBadge status={repeatabilityResult?.status || 'Pending'} />
        </button>

        <button
          type="button"
          className={`tab-btn ${activeTab === 'eccentricity' ? 'active' : ''}`}
          onClick={() => setActiveTab('eccentricity')}
        >
          <Compass size={16} />
          <span>3. Eccentricity</span>
          <StatusBadge status={eccentricityResult?.status || 'Pending'} />
        </button>
      </div>

      {/* Test Form Views */}
      <div className="card">
        {activeTab === 'accuracy' && (
          <AccuracyTestForm
            observations={accuracyObs}
            setObservations={setAccuracyObs}
            calculationResult={accuracyResult}
            onCalculate={handleCalcAccuracy}
            activeWeights={activeWeights}
            toleranceLimit={acceptanceLimits.accuracyTolerance}
            isLocked={isLocked}
          />
        )}

        {activeTab === 'repeatability' && (
          <RepeatabilityTestForm
            series50={repSeries50}
            setSeries50={setRepSeries50}
            seriesNearMax={repSeriesNearMax}
            setSeriesNearMax={setRepSeriesNearMax}
            calculationResult={repeatabilityResult}
            onCalculate={handleCalcRepeatability}
            activeWeights={activeWeights}
            maxRangeLimit={acceptanceLimits.repeatabilityMaxRange}
            isLocked={isLocked}
          />
        )}

        {activeTab === 'eccentricity' && (
          <EccentricityTestForm
            readings={eccReadings}
            setReadings={setEccReadings}
            calculationResult={eccentricityResult}
            onCalculate={handleCalcEccentricity}
            activeWeights={activeWeights}
            maxDifferenceLimit={acceptanceLimits.eccentricityMaxDifference}
            isLocked={isLocked}
          />
        )}

        {/* Bottom tab navigation helper */}
        <div className="test-action-bar">
          <div>
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
              Evaluation Step: {activeTab === 'accuracy' ? '1 of 3' : activeTab === 'repeatability' ? '2 of 3' : '3 of 3'}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {activeTab !== 'accuracy' && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setActiveTab(activeTab === 'eccentricity' ? 'repeatability' : 'accuracy')}
              >
                Previous Test
              </button>
            )}
            {activeTab !== 'eccentricity' && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setActiveTab(activeTab === 'accuracy' ? 'repeatability' : 'eccentricity')}
              >
                Next Test
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Submission Confirmation Modal */}
      <ConfirmDialog
        isOpen={submitDialogOpen}
        onClose={() => setSubmitDialogOpen(false)}
        onConfirm={handleConfirmSubmit}
        title="Submit Laboratory Evaluation Session?"
        type={hasNotEvaluated ? 'warning' : 'primary'}
        confirmText="Confirm & Submit to Inspector"
      >
        <div>
          {hasNotEvaluated ? (
            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', padding: '0.75rem', borderRadius: '6px', color: '#92400e', marginBottom: '0.75rem', fontSize: '0.825rem' }}>
              <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.25rem' }}>
                <AlertTriangle size={15} />
                <span>Warning: Incomplete / Unevaluated Tests Detected</span>
              </div>
              One or more test sections currently have a <strong>NOT_EVALUATED</strong> status.
              As permitted by laboratory rules, you may proceed to submit this session; the Inspector will receive a documented warning and must provide an attestation note.
            </div>
          ) : (
            <p style={{ fontSize: '0.85rem', color: '#475569', marginBottom: '0.75rem' }}>
              All 3 tests have been computed. Once submitted, observations will be locked against editing and routed to the Inspector for official determination.
            </p>
          )}

          <div style={{ background: '#f8fafc', padding: '0.65rem 0.85rem', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '0.8rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.2rem 0' }}>
              <span>1. Accuracy of Indication:</span>
              <StatusBadge status={accuracyResult?.status || 'NOT_EVALUATED'} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.2rem 0' }}>
              <span>2. Repeatability:</span>
              <StatusBadge status={repeatabilityResult?.status || 'NOT_EVALUATED'} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.2rem 0' }}>
              <span>3. Eccentricity:</span>
              <StatusBadge status={eccentricityResult?.status || 'NOT_EVALUATED'} />
            </div>
          </div>
        </div>
      </ConfirmDialog>
    </div>
  );
}
