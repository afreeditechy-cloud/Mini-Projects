import React, { useEffect, useState } from 'react';
import { generateReportQRCode } from '../../services/reportService';
import StatusBadge from '../common/StatusBadge';

/**
 * Printable high-fidelity NAWI Evaluation Certificate.
 * Follows formal laboratory styling (Times New Roman, monochrome, clean borders).
 */
export default function PrintableReport({ report }) {
  const [qrCodeUrl, setQrCodeUrl] = useState(null);

  useEffect(() => {
    if (report) {
      generateReportQRCode(report).then((url) => {
        setQrCodeUrl(url);
      });
    }
  }, [report]);

  if (!report) return null;

  const {
    reportNumber,
    applicationNumber,
    manufacturer,
    instrumentName,
    model,
    serialNumber,
    accuracyClass,
    maxCapacity,
    minCapacity,
    verificationInterval,
    scaleInterval,
    testDate,
    approvalDate,
    labAssistant,
    inspector,
    inspectorDecision,
    inspectorComments,
    overallCalculationResult,
    tests,
  } = report;

  const accuracy = tests?.accuracy;
  const repeatability = tests?.repeatability;
  const eccentricity = tests?.eccentricity;
  const tareFunction = tests?.tareFunction;
  const tareSetting = tests?.tareSetting;
  const discrimination = tests?.discrimination;
  const zeroReturn = tests?.zeroReturn;

  return (
    <div className="report-document" id="printable-report">
      {/* Official Header */}
      <div className="report-header">
        <div className="report-institution">National Metrology & Weighing Instrument Verification Bureau</div>
        <div className="report-title">NON-AUTOMATIC WEIGHING INSTRUMENT (NAWI) EVALUATION CERTIFICATE</div>
        <div className="report-subtitle">
          Issued under Laboratory Metrology Standards • Examination & Test Certification
        </div>
      </div>

      {/* Meta Grid & QR Code */}
      <div className="report-grid-meta">
        <div>
          <table className="report-meta-table">
            <tbody>
              <tr>
                <td className="report-meta-label">Report Number:</td>
                <td><strong>{reportNumber}</strong></td>
              </tr>
              <tr>
                <td className="report-meta-label">Application Number:</td>
                <td>{applicationNumber}</td>
              </tr>
              <tr>
                <td className="report-meta-label">Manufacturer:</td>
                <td>{manufacturer}</td>
              </tr>
              <tr>
                <td className="report-meta-label">Instrument / Model:</td>
                <td>{instrumentName} (Model: {model})</td>
              </tr>
              <tr>
                <td className="report-meta-label">Serial Number:</td>
                <td><code>{serialNumber}</code></td>
              </tr>
              <tr>
                <td className="report-meta-label">Accuracy Class:</td>
                <td>Class {accuracyClass}</td>
              </tr>
              <tr>
                <td className="report-meta-label">Capacity Range:</td>
                <td>Max: {maxCapacity} g / Min: {minCapacity} g</td>
              </tr>
              <tr>
                <td className="report-meta-label">Intervals (e / d):</td>
                <td>e = {verificationInterval} g / d = {scaleInterval} g</td>
              </tr>
              <tr>
                <td className="report-meta-label">Evaluation Date:</td>
                <td>{testDate}</td>
              </tr>
              <tr>
                <td className="report-meta-label">Approval Date:</td>
                <td>{approvalDate || 'Pending Approval'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* QR Code and Decision summary */}
        <div className="report-qr-box">
          {qrCodeUrl ? (
            <img src={qrCodeUrl} alt="Report Verification QR Code" className="report-qr-image" />
          ) : (
            <div style={{ width: 120, height: 120, border: '1px dashed #ccc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              QR Code
            </div>
          )}
          <span className="report-qr-caption">Scan to Verify Authenticity</span>
          
          <div style={{ marginTop: '0.75rem', textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Inspector Decision:</div>
            <div style={{ marginTop: '0.2rem' }}>
              <StatusBadge status={inspectorDecision} />
            </div>

            <div style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', marginTop: '0.5rem' }}>
              Overall Calculation:
            </div>
            <div style={{ marginTop: '0.2rem' }}>
              <StatusBadge status={overallCalculationResult} />
            </div>
          </div>
        </div>
      </div>

      {/* TEST 1: ACCURACY OF INDICATION */}
      <div className="report-section">
        <div className="report-section-title">
          1. Accuracy of Indication (Formula: Error = Indication - Reference Load; Absolute Error = |Error|)
        </div>
        <table className="report-table">
          <thead>
            <tr>
              <th>Seq</th>
              <th>Load Condition</th>
              <th>Reference Weight ID</th>
              <th>Reference Load</th>
              <th>Indication</th>
              <th>Error</th>
              <th>Absolute Error</th>
              <th>Acceptance Limit</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            {(accuracy?.observations || []).map((o, idx) => (
              <tr key={idx}>
                <td>{o.seq || idx + 1}</td>
                <td>{o.condition}</td>
                <td>{o.weightId || 'Zero Tare'}</td>
                <td>{o.referenceLoad} g</td>
                <td>{o.indication} g</td>
                <td>{o.error !== null ? `${o.error >= 0 ? '+' : ''}${o.error} g` : 'N/A'}</td>
                <td>{o.absError !== null ? `${o.absError} g` : 'N/A'}</td>
                <td>±{accuracy?.tolerance || 5} g</td>
                <td><strong>{o.pass ? 'PASS' : o.status || 'FAIL'}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="report-summary-bar">
          Section Result: {accuracy?.result || 'N/A'} (Configured Tolerance Limit: ±{accuracy?.tolerance || 5} g)
        </div>
      </div>

      {/* TEST 2: REPEATABILITY */}
      <div className="report-section">
        <div className="report-section-title">
          2. Repeatability (Formula: Range = Maximum Indication - Minimum Indication)
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '0.5rem' }}>
          {/* 50% series */}
          <div>
            <div style={{ fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
              Series 1: 50% Capacity (15000 g)
            </div>
            <table className="report-table">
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
                <tr style={{ background: '#f9fafb', fontWeight: 'bold' }}>
                  <td>Max / Min</td>
                  <td colSpan={2}>
                    Max: {repeatability?.series50?.max ?? 'N/A'} g | Min: {repeatability?.series50?.min ?? 'N/A'} g
                  </td>
                </tr>
                <tr style={{ background: '#f3f4f6', fontWeight: 'bold' }}>
                  <td>Range</td>
                  <td colSpan={2}>
                    {repeatability?.series50?.range ?? 'N/A'} g (Result: {repeatability?.series50?.pass ? 'PASS' : 'FAIL'})
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Near Max series */}
          <div>
            <div style={{ fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
              Series 2: Near Maximum Capacity (20000 g)
            </div>
            <table className="report-table">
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
                <tr style={{ background: '#f9fafb', fontWeight: 'bold' }}>
                  <td>Max / Min</td>
                  <td colSpan={2}>
                    Max: {repeatability?.seriesNearMax?.max ?? 'N/A'} g | Min: {repeatability?.seriesNearMax?.min ?? 'N/A'} g
                  </td>
                </tr>
                <tr style={{ background: '#f3f4f6', fontWeight: 'bold' }}>
                  <td>Range</td>
                  <td colSpan={2}>
                    {repeatability?.seriesNearMax?.range ?? 'N/A'} g (Result: {repeatability?.seriesNearMax?.pass ? 'PASS' : 'FAIL'})
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="report-summary-bar">
          Section Result: {repeatability?.result || 'N/A'} (Acceptance Range Limit: &le; {repeatability?.maxRangeLimit || 10} g)
        </div>
      </div>

      {/* TEST 3: ECCENTRICITY */}
      <div className="report-section">
        <div className="report-section-title">
          3. Eccentricity (Formula: Eccentricity Difference = Maximum Indication - Minimum Indication)
        </div>
        <table className="report-table">
          <thead>
            <tr>
              <th>Position Code</th>
              <th>Platform Location</th>
              <th>Reference Weight ID</th>
              <th>Reference Load</th>
              <th>Indication</th>
            </tr>
          </thead>
          <tbody>
            {(eccentricity?.readings || []).map((r, i) => (
              <tr key={i}>
                <td><strong>{r.position}</strong></td>
                <td>{r.label || r.position}</td>
                <td>{r.weightId || 'WT-DEMO-010'}</td>
                <td>{r.referenceLoad} g</td>
                <td>{r.indication} g</td>
              </tr>
            ))}
            <tr style={{ background: '#f9fafb', fontWeight: 'bold' }}>
              <td>Summary</td>
              <td colSpan={4}>
                Max Indication: {eccentricity?.max ?? 'N/A'} g | Min Indication: {eccentricity?.min ?? 'N/A'} g | Difference: {eccentricity?.difference ?? 'N/A'} g
              </td>
            </tr>
          </tbody>
        </table>
        <div className="report-summary-bar">
          Section Result: {eccentricity?.result || 'N/A'} (Acceptance Difference Limit: &le; {eccentricity?.maxDifferenceLimit || 10} g)
        </div>
      </div>

      {/* TEST 4: TARE FUNCTION TEST */}
      <div className="report-section">
        <div className="report-section-title">
          4. Tare Function Test (Formula: Expected Net = Gross - Tare; Error = Indicated Net - Expected Net)
        </div>
        <table className="report-table">
          <thead>
            <tr>
              <th>Seq</th>
              <th>Gross Load</th>
              <th>Tare Load</th>
              <th>Expected Net</th>
              <th>Indicated Net</th>
              <th>Error</th>
              <th>Absolute Error</th>
              <th>Acceptance Limit</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            {(tareFunction?.observations || []).map((o, idx) => (
              <tr key={idx}>
                <td>{o.seq || idx + 1}</td>
                <td>{o.grossLoad} g</td>
                <td>{o.tareLoad} g</td>
                <td>{o.expectedNet} g</td>
                <td>{o.indicatedNet} g</td>
                <td>{o.error !== null ? `${o.error >= 0 ? '+' : ''}${o.error} g` : 'N/A'}</td>
                <td>{o.absError !== null ? `${o.absError} g` : 'N/A'}</td>
                <td>±{tareFunction?.tolerance || 5} g</td>
                <td><strong>{o.pass ? 'PASS' : o.status || 'FAIL'}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="report-summary-bar">
          Section Result: {tareFunction?.result || 'N/A'} (Configured Tolerance Limit: ±{tareFunction?.tolerance || 5} g)
        </div>
      </div>

      {/* TEST 5: TARE SETTING ACCURACY */}
      <div className="report-section">
        <div className="report-section-title">
          5. Tare Setting Accuracy — Simplified Project Method (Formula: Tare Setting Error = Observed Residual Error)
        </div>
        <div style={{ fontSize: '0.8rem', color: '#4b5563', marginBottom: '0.4rem', fontStyle: 'italic' }}>
          Simplified evaluation method checking indicated residual tare error directly against tolerance.
        </div>
        <table className="report-table">
          <thead>
            <tr>
              <th>Seq</th>
              <th>Applied Tare Load</th>
              <th>Observed Residual Error</th>
              <th>Additional Ref Load</th>
              <th>Error</th>
              <th>Absolute Error</th>
              <th>Acceptance Limit</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            {(tareSetting?.observations || []).map((o, idx) => (
              <tr key={idx}>
                <td>{o.seq || idx + 1}</td>
                <td>{o.tareLoad} g</td>
                <td>{o.observedResidual} g</td>
                <td>{o.additionalLoad || 0} g</td>
                <td>{o.error !== null ? `${o.error >= 0 ? '+' : ''}${o.error} g` : 'N/A'}</td>
                <td>{o.absError !== null ? `${o.absError} g` : 'N/A'}</td>
                <td>±{tareSetting?.tolerance || 5} g</td>
                <td><strong>{o.pass ? 'PASS' : o.status || 'FAIL'}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="report-summary-bar">
          Section Result: {tareSetting?.result || 'N/A'} (Configured Tolerance Limit: ±{tareSetting?.tolerance || 5} g) [Simplified Check]
        </div>
      </div>

      {/* TEST 6: DISCRIMINATION TEST */}
      <div className="report-section">
        <div className="report-section-title">
          6. Discrimination Test — Simplified Check (Formula: Indication Change = Final - Initial vs d = 10 g)
        </div>
        <div style={{ fontSize: '0.8rem', color: '#4b5563', marginBottom: '0.4rem', fontStyle: 'italic' }}>
          Simplified evaluation checking whether an added reference load produces the expected indication change d=10 g within tolerance.
        </div>
        <table className="report-table">
          <thead>
            <tr>
              <th>Seq</th>
              <th>Initial Ref Load</th>
              <th>Initial Indication</th>
              <th>Added Ref Load</th>
              <th>Final Indication</th>
              <th>Observed Change</th>
              <th>Expected (d)</th>
              <th>Difference</th>
              <th>Acceptance Limit</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            {(discrimination?.observations || []).map((o, idx) => (
              <tr key={idx}>
                <td>{o.seq || idx + 1}</td>
                <td>{o.initialLoad} g</td>
                <td>{o.initialIndication} g</td>
                <td>{o.additionalLoad} g</td>
                <td>{o.finalIndication} g</td>
                <td>{o.indicationChange !== null ? `${o.indicationChange} g` : 'N/A'}</td>
                <td>{o.expectedChange !== null ? `${o.expectedChange} g` : (o.scaleIntervalD ? `${o.scaleIntervalD} g` : '10 g')}</td>
                <td>{o.difference !== null ? `${o.difference} g` : 'N/A'}</td>
                <td>&le; {discrimination?.tolerance || 5} g</td>
                <td><strong>{o.pass ? 'PASS' : o.status || 'FAIL'}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="report-summary-bar">
          Section Result: {discrimination?.result || 'N/A'} (Tolerance Limit: &le; {discrimination?.tolerance || 5} g vs d={discrimination?.scaleIntervalD || 10} g) [Simplified Check]
        </div>
      </div>

      {/* TEST 7: ZERO RETURN TEST */}
      <div className="report-section">
        <div className="report-section-title">
          7. Zero Return Test (Formula: Zero Return Error = |Final Zero Indication - Initial Zero Indication|)
        </div>
        <table className="report-table">
          <thead>
            <tr>
              <th>Seq</th>
              <th>Initial Zero Indication</th>
              <th>Applied Ref Load</th>
              <th>Duration</th>
              <th>Final Zero Indication</th>
              <th>Zero Return Error</th>
              <th>Acceptance Limit</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            {(zeroReturn?.observations || []).map((o, idx) => (
              <tr key={idx}>
                <td>{o.seq || idx + 1}</td>
                <td>{o.initialZero} g</td>
                <td>{o.appliedLoad} g</td>
                <td>{o.durationMinutes} min</td>
                <td>{o.finalZero} g</td>
                <td>{o.zeroReturnError !== null ? `${o.zeroReturnError} g` : 'N/A'}</td>
                <td>&le; {zeroReturn?.tolerance || 5} g</td>
                <td><strong>{o.pass ? 'PASS' : o.status || 'FAIL'}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="report-summary-bar">
          Section Result: {zeroReturn?.result || 'N/A'} (Acceptance Drift Limit: &le; {zeroReturn?.tolerance || 5} g)
        </div>
      </div>

      {/* Inspector Review & Attestation Remarks */}
      <div className="report-attestation-box">
        <strong>Inspector Review Attestation & Comments:</strong>
        <p style={{ marginTop: '0.4rem', fontStyle: 'italic' }}>
          "{inspectorComments || 'The non-automatic weighing instrument under test satisfies statutory metrology tolerances and verification thresholds.'}"
        </p>

        <div className="report-signature-row">
          <div className="report-signature-block">
            <strong>{labAssistant}</strong>
            <div>Laboratory Testing Officer</div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Test Date: {testDate}</div>
          </div>
          <div className="report-signature-block">
            <strong>{inspector}</strong>
            <div>Authorized Metrology Inspector</div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Decision: {inspectorDecision} ({approvalDate || testDate})</div>
          </div>
        </div>
      </div>
    </div>
  );
}
