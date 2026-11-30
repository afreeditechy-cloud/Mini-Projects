import React, { useState } from 'react';
import AccuracyTestForm from './AccuracyTestForm';
import RepeatabilityTestForm from './RepeatabilityTestForm';
import EccentricityTestForm from './EccentricityTestForm';
import TareFunctionTestForm from './TareFunctionTestForm';
import TareSettingTestForm from './TareSettingTestForm';
import DiscriminationTestForm from './DiscriminationTestForm';
import ZeroReturnTestForm from './ZeroReturnTestForm';

import ConfirmDialog from '../../components/common/ConfirmDialog';
import StatusBadge from '../../components/common/StatusBadge';
import {
  calculateAccuracy,
  calculateRepeatability,
  calculateEccentricity,
  calculateTareFunction,
  calculateTareSettingAccuracy,
  calculateDiscrimination,
  calculateZeroReturn,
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
  Layers,
  Repeat,
  Compass,
  Scale,
  Settings,
  Sliders,
  RotateCcw,
  Calculator,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const TEST_TABS = [
  { id: 'accuracy', label: '1. Accuracy', fullName: 'Accuracy of Indication', icon: Layers },
  { id: 'repeatability', label: '2. Repeatability', fullName: 'Repeatability', icon: Repeat },
  { id: 'eccentricity', label: '3. Eccentricity', fullName: 'Eccentricity', icon: Compass },
  { id: 'tareFunction', label: '4. Tare Function', fullName: 'Tare Function Test', icon: Scale },
  { id: 'tareSetting', label: '5. Tare Setting', fullName: 'Tare Setting Accuracy', icon: Settings },
  { id: 'discrimination', label: '6. Discrimination', fullName: 'Discrimination Test', icon: Sliders },
  { id: 'zeroReturn', label: '7. Zero Return', fullName: 'Zero Return Test', icon: RotateCcw },
];

export default function EvaluationSession({
  application,
  existingSession,
  acceptanceLimits,
  currentUser,
  onBack,
  onToast,
  refreshData,
}) {
  const [activeTab, setActiveTab] = useState('accuracy');
  const isLocked = existingSession?.status === 'SUBMITTED' || existingSession?.status === 'APPROVED';

  // Active reference weights for dropdowns
  const [activeWeights] = useState(() => getActiveReferenceWeights());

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

  // --- 4. TARE FUNCTION STATE ---
  const [tareFnObs, setTareFnObs] = useState(
    existingSession?.tests?.tareFunction?.observations || [
      { seq: 1, grossLoad: 15000, tareLoad: 5000, expectedNet: 10000, indicatedNet: '', unit: 'g' },
      { seq: 2, grossLoad: 20000, tareLoad: 10000, expectedNet: 10000, indicatedNet: '', unit: 'g' },
    ]
  );
  const [tareFnResult, setTareFnResult] = useState(existingSession?.tests?.tareFunction || null);

  // --- 5. TARE SETTING STATE ---
  const [tareSetObs, setTareSetObs] = useState(
    existingSession?.tests?.tareSetting?.observations || [
      { seq: 1, tareLoad: 5000, observedResidual: '', additionalLoad: 0, unit: 'g' },
      { seq: 2, tareLoad: 10000, observedResidual: '', additionalLoad: 0, unit: 'g' },
    ]
  );
  const [tareSetResult, setTareSetResult] = useState(existingSession?.tests?.tareSetting || null);

  // --- 6. DISCRIMINATION STATE ---
  const [discriminationObs, setDiscriminationObs] = useState(
    existingSession?.tests?.discrimination?.observations || [
      {
        seq: 1,
        initialLoad: 10000,
        initialIndication: '',
        scaleIntervalD: application.scaleInterval || 10,
        additionalLoad: 14,
        finalIndication: '',
        unit: 'g',
      },
      {
        seq: 2,
        initialLoad: 20000,
        initialIndication: '',
        scaleIntervalD: application.scaleInterval || 10,
        additionalLoad: 14,
        finalIndication: '',
        unit: 'g',
      },
    ]
  );
  const [discriminationResult, setDiscriminationResult] = useState(existingSession?.tests?.discrimination || null);

  // --- 7. ZERO RETURN STATE ---
  const [zeroReturnObs, setZeroReturnObs] = useState(
    existingSession?.tests?.zeroReturn?.observations || [
      { seq: 1, initialZero: 0, appliedLoad: 20000, durationMinutes: 15, finalZero: '', unit: 'g' },
      { seq: 2, initialZero: 0, appliedLoad: 30000, durationMinutes: 30, finalZero: '', unit: 'g' },
    ]
  );
  const [zeroReturnResult, setZeroReturnResult] = useState(existingSession?.tests?.zeroReturn || null);

  // Submission confirmation dialog
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);

  // --- CALCULATION HANDLERS ---
  const handleCalcAccuracy = () => {
    const res = calculateAccuracy(accuracyObs, acceptanceLimits.accuracyTolerance);
    setAccuracyResult(res);
    onToast(`Accuracy computed: ${res.status}`, res.status === 'PASS' ? 'success' : res.status === 'FAIL' ? 'error' : 'warning');
    return res;
  };

  const handleCalcRepeatability = () => {
    const res = calculateRepeatability(repSeries50, repSeriesNearMax, acceptanceLimits.repeatabilityMaxRange);
    setRepeatabilityResult(res);
    onToast(`Repeatability computed: ${res.status}`, res.status === 'PASS' ? 'success' : res.status === 'FAIL' ? 'error' : 'warning');
    return res;
  };

  const handleCalcEccentricity = () => {
    const res = calculateEccentricity(eccReadings, acceptanceLimits.eccentricityMaxDifference);
    setEccentricityResult(res);
    onToast(`Eccentricity computed: ${res.status}`, res.status === 'PASS' ? 'success' : res.status === 'FAIL' ? 'error' : 'warning');
    return res;
  };

  const handleCalcTareFunction = () => {
    const res = calculateTareFunction(tareFnObs, acceptanceLimits.tareFunctionTolerance ?? 5);
    setTareFnResult(res);
    onToast(`Tare Function computed: ${res.status}`, res.status === 'PASS' ? 'success' : res.status === 'FAIL' ? 'error' : 'warning');
    return res;
  };

  const handleCalcTareSetting = () => {
    const res = calculateTareSettingAccuracy(tareSetObs, acceptanceLimits.tareSettingTolerance ?? 5);
    setTareSetResult(res);
    onToast(`Tare Setting Accuracy computed: ${res.status}`, res.status === 'PASS' ? 'success' : res.status === 'FAIL' ? 'error' : 'warning');
    return res;
  };

  const handleCalcDiscrimination = () => {
    const res = calculateDiscrimination(
      discriminationObs,
      acceptanceLimits.discriminationTolerance ?? 5,
      application.scaleInterval || 10
    );
    setDiscriminationResult(res);
    onToast(`Discrimination computed: ${res.status}`, res.status === 'PASS' ? 'success' : res.status === 'FAIL' ? 'error' : 'warning');
    return res;
  };

  const handleCalcZeroReturn = () => {
    const res = calculateZeroReturn(zeroReturnObs, acceptanceLimits.zeroReturnTolerance ?? 5);
    setZeroReturnResult(res);
    onToast(`Zero Return computed: ${res.status}`, res.status === 'PASS' ? 'success' : res.status === 'FAIL' ? 'error' : 'warning');
    return res;
  };

  // Helper to compute active test
  const handleCalcActiveTest = () => {
    switch (activeTab) {
      case 'accuracy': return handleCalcAccuracy();
      case 'repeatability': return handleCalcRepeatability();
      case 'eccentricity': return handleCalcEccentricity();
      case 'tareFunction': return handleCalcTareFunction();
      case 'tareSetting': return handleCalcTareSetting();
      case 'discrimination': return handleCalcDiscrimination();
      case 'zeroReturn': return handleCalcZeroReturn();
      default: return null;
    }
  };

  // Build complete 7-test session payload
  const buildCurrentSessionData = (targetStatus = 'IN_PROGRESS') => {
    const acc = accuracyResult || calculateAccuracy(accuracyObs, acceptanceLimits.accuracyTolerance);
    const rep = repeatabilityResult || calculateRepeatability(repSeries50, repSeriesNearMax, acceptanceLimits.repeatabilityMaxRange);
    const ecc = eccentricityResult || calculateEccentricity(eccReadings, acceptanceLimits.eccentricityMaxDifference);
    const tareFn = tareFnResult || calculateTareFunction(tareFnObs, acceptanceLimits.tareFunctionTolerance ?? 5);
    const tareSet = tareSetResult || calculateTareSettingAccuracy(tareSetObs, acceptanceLimits.tareSettingTolerance ?? 5);
    const disc = discriminationResult || calculateDiscrimination(discriminationObs, acceptanceLimits.discriminationTolerance ?? 5, application.scaleInterval || 10);
    const zeroRet = zeroReturnResult || calculateZeroReturn(zeroReturnObs, acceptanceLimits.zeroReturnTolerance ?? 5);

    const overall = computeOverallResult(
      acc.status,
      rep.status,
      ecc.status,
      tareFn.status,
      tareSet.status,
      disc.status,
      zeroRet.status
    );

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
        tareFunction: {
          ...tareFn,
          completed: true,
          result: tareFn.status,
          observations: tareFnObs,
        },
        tareSetting: {
          ...tareSet,
          completed: true,
          result: tareSet.status,
          observations: tareSetObs,
        },
        discrimination: {
          ...disc,
          completed: true,
          result: disc.status,
          observations: discriminationObs,
        },
        zeroReturn: {
          ...zeroRet,
          completed: true,
          result: zeroRet.status,
          observations: zeroReturnObs,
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
    const acc = accuracyResult || calculateAccuracy(accuracyObs, acceptanceLimits.accuracyTolerance);
    const rep = repeatabilityResult || calculateRepeatability(repSeries50, repSeriesNearMax, acceptanceLimits.repeatabilityMaxRange);
    const ecc = eccentricityResult || calculateEccentricity(eccReadings, acceptanceLimits.eccentricityMaxDifference);
    const tareFn = tareFnResult || calculateTareFunction(tareFnObs, acceptanceLimits.tareFunctionTolerance ?? 5);
    const tareSet = tareSetResult || calculateTareSettingAccuracy(tareSetObs, acceptanceLimits.tareSettingTolerance ?? 5);
    const disc = discriminationResult || calculateDiscrimination(discriminationObs, acceptanceLimits.discriminationTolerance ?? 5, application.scaleInterval || 10);
    const zeroRet = zeroReturnResult || calculateZeroReturn(zeroReturnObs, acceptanceLimits.zeroReturnTolerance ?? 5);

    setAccuracyResult(acc);
    setRepeatabilityResult(rep);
    setEccentricityResult(ecc);
    setTareFnResult(tareFn);
    setTareSetResult(tareSet);
    setDiscriminationResult(disc);
    setZeroReturnResult(zeroRet);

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

  // Active tab index & navigation helpers
  const currentTabIndex = TEST_TABS.findIndex((t) => t.id === activeTab);
  const currentTabInfo = TEST_TABS[currentTabIndex] || TEST_TABS[0];

  const goToPrevious = () => {
    if (currentTabIndex > 0) {
      setActiveTab(TEST_TABS[currentTabIndex - 1].id);
    }
  };

  const goToNext = () => {
    if (currentTabIndex < TEST_TABS.length - 1) {
      setActiveTab(TEST_TABS[currentTabIndex + 1].id);
    }
  };

  // Check if any of the 7 tests has NOT_EVALUATED
  const testResultsMap = {
    accuracy: accuracyResult?.status || 'NOT_EVALUATED',
    repeatability: repeatabilityResult?.status || 'NOT_EVALUATED',
    eccentricity: eccentricityResult?.status || 'NOT_EVALUATED',
    tareFunction: tareFnResult?.status || 'NOT_EVALUATED',
    tareSetting: tareSetResult?.status || 'NOT_EVALUATED',
    discrimination: discriminationResult?.status || 'NOT_EVALUATED',
    zeroReturn: zeroReturnResult?.status || 'NOT_EVALUATED',
  };

  const hasNotEvaluated = Object.values(testResultsMap).some((s) => s === 'NOT_EVALUATED');

  return (
    <div className="eval-session-body">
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
              App #{application.applicationNumber} • Serial: {application.serialNumber} • Class {application.accuracyClass || 'III'} • 7 Tests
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

      {/* 7 Test Tabs */}
      <div className="tabs-header">
        {TEST_TABS.map((tab, _idx) => {
          const Icon = tab.icon;
          const status = testResultsMap[tab.id];
          return (
            <button
              key={tab.id}
              type="button"
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={15} />
              <span>{tab.label}</span>
              <StatusBadge status={status} />
            </button>
          );
        })}
      </div>

      {/* Test Form Views Container */}
      <div className="card" style={{ paddingBottom: '0.5rem' }}>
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

        {activeTab === 'tareFunction' && (
          <TareFunctionTestForm
            observations={tareFnObs}
            setObservations={setTareFnObs}
            calculationResult={tareFnResult}
            onCalculate={handleCalcTareFunction}
            activeWeights={activeWeights}
            toleranceLimit={acceptanceLimits.tareFunctionTolerance ?? 5}
            isLocked={isLocked}
          />
        )}

        {activeTab === 'tareSetting' && (
          <TareSettingTestForm
            observations={tareSetObs}
            setObservations={setTareSetObs}
            calculationResult={tareSetResult}
            onCalculate={handleCalcTareSetting}
            activeWeights={activeWeights}
            toleranceLimit={acceptanceLimits.tareSettingTolerance ?? 5}
            isLocked={isLocked}
          />
        )}

        {activeTab === 'discrimination' && (
          <DiscriminationTestForm
            observations={discriminationObs}
            setObservations={setDiscriminationObs}
            calculationResult={discriminationResult}
            onCalculate={handleCalcDiscrimination}
            activeWeights={activeWeights}
            toleranceLimit={acceptanceLimits.discriminationTolerance ?? 5}
            scaleIntervalD={application.scaleInterval || 10}
            isLocked={isLocked}
          />
        )}

        {activeTab === 'zeroReturn' && (
          <ZeroReturnTestForm
            observations={zeroReturnObs}
            setObservations={setZeroReturnObs}
            calculationResult={zeroReturnResult}
            onCalculate={handleCalcZeroReturn}
            activeWeights={activeWeights}
            toleranceLimit={acceptanceLimits.zeroReturnTolerance ?? 5}
            isLocked={isLocked}
          />
        )}

        {/* Sticky Bottom Action Bar */}
        <div className="sticky-bottom-bar-container">
          <div className="sticky-bottom-bar-left">
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0f172a' }}>
              Test {currentTabIndex + 1} of 7:
            </span>
            <span style={{ fontSize: '0.825rem', color: '#64748b' }}>
              {currentTabInfo.fullName}
            </span>
            <StatusBadge status={testResultsMap[currentTabInfo.id]} />
          </div>

          <div className="sticky-bottom-bar-right">
            {!isLocked && (
              <>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleSaveProgress}
                  title="Save current inputs to localStorage"
                >
                  <Save size={14} />
                  <span>Save Progress</span>
                </button>

                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleCalcActiveTest}
                  title="Run calculation for this test"
                >
                  <Calculator size={14} />
                  <span>Compute {currentTabInfo.label.split('. ')[1]}</span>
                </button>
              </>
            )}

            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={goToPrevious}
              disabled={currentTabIndex === 0}
              title="Go to previous test"
            >
              <ChevronLeft size={14} />
              <span>Previous Test</span>
            </button>

            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={goToNext}
              disabled={currentTabIndex === TEST_TABS.length - 1}
              title="Go to next test"
            >
              <span>Next Test</span>
              <ChevronRight size={14} />
            </button>

            {!isLocked && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleInitiateSubmit}
                style={{ marginLeft: '0.5rem', background: '#0f766e' }}
              >
                <Send size={14} />
                <span>Submit Evaluation Session</span>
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
              All 7 tests have been computed. Once submitted, observations will be locked against editing and routed to the Inspector for official determination.
            </p>
          )}

          <div style={{ background: '#f8fafc', padding: '0.65rem 0.85rem', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '0.8rem' }}>
            {TEST_TABS.map((tab) => (
              <div key={tab.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0', borderBottom: '1px solid #f1f5f9' }}>
                <span>{tab.label} ({tab.fullName}):</span>
                <StatusBadge status={testResultsMap[tab.id]} />
              </div>
            ))}
          </div>
        </div>
      </ConfirmDialog>
    </div>
  );
}
