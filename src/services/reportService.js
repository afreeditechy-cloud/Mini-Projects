/**
 * NAWI Evaluation - Report Generation Service
 * Generates downloadable PDF verification certificates (jsPDF + autotable)
 * and generates verification QR codes using `qrcode`.
 */

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import QRCode from 'qrcode';

/**
 * Generate a QR code data URL containing verification metadata.
 */
export async function generateReportQRCode(report) {
  try {
    const payload = JSON.stringify({
      rep: report.reportNumber,
      app: report.applicationNumber,
      sn: report.serialNumber,
      inst: report.instrumentName,
      mfr: report.manufacturer,
      res: report.overallCalculationResult,
      dec: report.inspectorDecision,
      insp: report.inspector,
      date: report.approvalDate || report.testDate,
      v: 'NAWI-CERT-v1',
    });

    const qrDataUrl = await QRCode.toDataURL(payload, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 160,
      color: {
        dark: '#111827',
        light: '#ffffff',
      },
    });

    return qrDataUrl;
  } catch (err) {
    console.error('[ReportService] Error generating QR code:', err);
    return null;
  }
}

/**
 * Generates and triggers download of the official NAWI Evaluation Certificate PDF.
 * Styled in professional monochrome / high-contrast laboratory format.
 */
export async function downloadReportPDF(report) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;

  // Use standard Times font for official metrological report aesthetics
  doc.setFont('times', 'normal');

  // Generate QR Code data URL
  const qrDataUrl = await generateReportQRCode(report);

  // Header Border / Top Rule
  doc.setDrawColor(30, 41, 59);
  doc.setLineWidth(0.8);
  doc.line(margin, 12, pageWidth - margin, 12);

  // Institution & Header Title
  doc.setFontSize(15);
  doc.setFont('times', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('NATIONAL METROLOGY & WEIGHING INSTRUMENT BUREAU', pageWidth / 2, 19, { align: 'center' });

  doc.setFontSize(11);
  doc.setFont('times', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('NON-AUTOMATIC WEIGHING INSTRUMENT (NAWI) VERIFICATION REPORT', pageWidth / 2, 25, { align: 'center' });

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Compliant with Metrological Verification Standards • Non-Automatic Weighing Instruments', pageWidth / 2, 29, { align: 'center' });

  doc.setLineWidth(0.4);
  doc.line(margin, 31, pageWidth - margin, 31);

  // Top Section: Metadata Grid & QR Code
  // Left Column: Report & Application details
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);

  let curY = 37;
  const leftX = margin + 2;
  const valX = margin + 42;

  const printMetaRow = (label, val, bold = false) => {
    doc.setFont('times', 'bold');
    doc.text(label, leftX, curY);
    doc.setFont('times', bold ? 'bold' : 'normal');
    doc.text(String(val || 'N/A'), valX, curY);
    curY += 5;
  };

  printMetaRow('Report Number:', report.reportNumber, true);
  printMetaRow('Application Number:', report.applicationNumber);
  printMetaRow('Manufacturer:', report.manufacturer);
  printMetaRow('Instrument Name:', report.instrumentName);
  printMetaRow('Model / Serial No:', `${report.model} / ${report.serialNumber}`);
  printMetaRow('Accuracy Class:', `Class ${report.accuracyClass}`);
  printMetaRow('Max / Min Capacity:', `Max ${report.maxCapacity} g / Min ${report.minCapacity} g`);
  printMetaRow('Intervals (e / d):', `e = ${report.verificationInterval} g / d = ${report.scaleInterval} g`);

  // QR Code on Top Right
  if (qrDataUrl) {
    doc.addImage(qrDataUrl, 'PNG', pageWidth - margin - 32, 33, 30, 30);
    doc.setFontSize(7);
    doc.setFont('times', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text('Scan for Verification', pageWidth - margin - 17, 65, { align: 'center' });
  }

  // Right Column Sign-offs & Evaluation Status
  const rightX = pageWidth - margin - 100;
  const rightValX = pageWidth - margin - 58;
  let rightY = 37;

  const printRightRow = (label, val, isPill = false, isPass = false) => {
    doc.setFont('times', 'bold');
    doc.text(label, rightX, rightY);
    if (isPill) {
      doc.setFont('times', 'bold');
      doc.setTextColor(isPass ? 21 : 185, isPass ? 128 : 28, isPass ? 61 : 28);
      doc.text(String(val), rightValX, rightY);
      doc.setTextColor(30, 41, 59);
    } else {
      doc.setFont('times', 'normal');
      doc.text(String(val || 'N/A'), rightValX, rightY);
    }
    rightY += 5;
  };

  printRightRow('Evaluation Date:', report.testDate);
  printRightRow('Approval Date:', report.approvalDate || 'Pending');
  printRightRow('Testing Lab Officer:', report.labAssistant);
  printRightRow('Certified Inspector:', report.inspector);
  printRightRow(
    'Inspector Decision:',
    report.inspectorDecision,
    true,
    report.inspectorDecision === 'APPROVED'
  );
  printRightRow(
    'Calculation Result:',
    report.overallCalculationResult,
    true,
    report.overallCalculationResult === 'PASS'
  );

  curY = 74;

  // Horizontal separator before tests
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.line(margin, curY, pageWidth - margin, curY);
  curY += 6;

  // --- 1. ACCURACY OF INDICATION ---
  doc.setFontSize(10);
  doc.setFont('times', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('1. ACCURACY OF INDICATION (Formula: Error = Indication - Reference Load; Absolute Error = |Error|)', margin, curY);
  curY += 3;

  const accuracyRows = (report.tests?.accuracy?.observations || []).map((o) => [
    o.seq,
    o.condition,
    `${o.referenceLoad} g`,
    `${o.indication} g`,
    o.error !== null ? `${o.error >= 0 ? '+' : ''}${o.error} g` : 'N/A',
    o.absError !== null ? `${o.absError} g` : 'N/A',
    `±${report.tests?.accuracy?.tolerance || 5} g`,
    o.pass ? 'PASS' : o.status || 'FAIL',
  ]);

  autoTable(doc, {
    startY: curY,
    margin: { left: margin, right: margin },
    head: [['Seq', 'Load Condition', 'Ref Load', 'Indication', 'Error', 'Abs Error', 'Acceptance Limit', 'Result']],
    body: accuracyRows,
    theme: 'grid',
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontSize: 8,
      font: 'times',
      fontStyle: 'bold',
      halign: 'center',
    },
    bodyStyles: {
      fontSize: 7.5,
      font: 'times',
      textColor: [30, 41, 59],
      halign: 'center',
    },
    columnStyles: {
      0: { cellWidth: 10 },
      1: { cellWidth: 26 },
      2: { cellWidth: 24 },
      3: { cellWidth: 24 },
      4: { cellWidth: 20 },
      5: { cellWidth: 20 },
      6: { cellWidth: 32 },
      7: { cellWidth: 22, fontStyle: 'bold' },
    },
    styles: { cellPadding: 1.5, lineColor: [203, 213, 225], lineWidth: 0.2 },
  });

  curY = doc.lastAutoTable.finalY + 4;

  // Accuracy summary row
  doc.setFontSize(8);
  doc.setFont('times', 'bold');
  doc.text(
    `Accuracy Result: ${report.tests?.accuracy?.result || 'N/A'} (Tolerance Limit: ±${report.tests?.accuracy?.tolerance || 5} g)`,
    margin,
    curY
  );
  curY += 7;

  // --- 2. REPEATABILITY ---
  doc.setFontSize(10);
  doc.setFont('times', 'bold');
  doc.text('2. REPEATABILITY (Formula: Range = Maximum Indication - Minimum Indication)', margin, curY);
  curY += 3;

  const rep50 = report.tests?.repeatability?.series50;
  const repNearMax = report.tests?.repeatability?.seriesNearMax;

  const repRows = [];
  for (let i = 0; i < 5; i++) {
    const r50 = rep50?.readings?.[i];
    const rNm = repNearMax?.readings?.[i];
    repRows.push([
      `Repetition ${i + 1}`,
      `${r50?.referenceLoad || 15000} g`,
      r50 ? `${r50.indication} g` : 'N/A',
      `${rNm?.referenceLoad || 20000} g`,
      rNm ? `${rNm.indication} g` : 'N/A',
    ]);
  }

  // Add Summary Rows for Range
  repRows.push([
    'Max / Min',
    `Max: ${rep50?.max ?? 'N/A'} g`,
    `Min: ${rep50?.min ?? 'N/A'} g`,
    `Max: ${repNearMax?.max ?? 'N/A'} g`,
    `Min: ${repNearMax?.min ?? 'N/A'} g`,
  ]);
  repRows.push([
    'Calculated Range',
    `Range: ${rep50?.range ?? 'N/A'} g`,
    `Status: ${rep50?.pass ? 'PASS' : rep50?.status || 'N/A'}`,
    `Range: ${repNearMax?.range ?? 'N/A'} g`,
    `Status: ${repNearMax?.pass ? 'PASS' : repNearMax?.status || 'N/A'}`,
  ]);

  autoTable(doc, {
    startY: curY,
    margin: { left: margin, right: margin },
    head: [
      [
        'Repetition',
        '50% Cap Ref Load',
        '50% Cap Indication',
        'Near Max Ref Load',
        'Near Max Indication',
      ],
    ],
    body: repRows,
    theme: 'grid',
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontSize: 8,
      font: 'times',
      fontStyle: 'bold',
      halign: 'center',
    },
    bodyStyles: {
      fontSize: 7.5,
      font: 'times',
      textColor: [30, 41, 59],
      halign: 'center',
    },
    styles: { cellPadding: 1.5, lineColor: [203, 213, 225], lineWidth: 0.2 },
  });

  curY = doc.lastAutoTable.finalY + 4;

  doc.setFontSize(8);
  doc.setFont('times', 'bold');
  doc.text(
    `Repeatability Result: ${report.tests?.repeatability?.result || 'N/A'} (Acceptance Range Limit: <= ${report.tests?.repeatability?.maxRangeLimit || 10} g)`,
    margin,
    curY
  );
  curY += 7;

  // --- 3. ECCENTRICITY ---
  doc.setFontSize(10);
  doc.setFont('times', 'bold');
  doc.text('3. ECCENTRICITY (Formula: Eccentricity Difference = Maximum Indication - Minimum Indication)', margin, curY);
  curY += 3;

  const eccTest = report.tests?.eccentricity;
  const eccRows = (eccTest?.readings || []).map((r) => [
    r.position,
    r.label || r.position,
    `${r.referenceLoad} g`,
    `${r.indication} g`,
  ]);

  eccRows.push([
    'Summary',
    `Difference: ${eccTest?.difference ?? 'N/A'} g`,
    `Acceptance Limit: <= ${eccTest?.maxDifferenceLimit || 10} g`,
    `Result: ${eccTest?.result || 'N/A'}`,
  ]);

  autoTable(doc, {
    startY: curY,
    margin: { left: margin, right: margin },
    head: [['Position Code', 'Platform Position', 'Reference Load', 'Indication']],
    body: eccRows,
    theme: 'grid',
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontSize: 8,
      font: 'times',
      fontStyle: 'bold',
      halign: 'center',
    },
    bodyStyles: {
      fontSize: 7.5,
      font: 'times',
      textColor: [30, 41, 59],
      halign: 'center',
    },
    styles: { cellPadding: 1.5, lineColor: [203, 213, 225], lineWidth: 0.2 },
  });

  curY = doc.lastAutoTable.finalY + 4;

  doc.setFontSize(8);
  doc.setFont('times', 'bold');
  doc.text(
    `Eccentricity Result: ${eccTest?.result || 'N/A'} (Acceptance Difference Limit: <= ${eccTest?.maxDifferenceLimit || 10} g)`,
    margin,
    curY
  );

  // --- PAGE 2: TESTS 4 TO 7 & INSPECTOR ATTESTATION ---
  doc.addPage();

  // Page 2 Continuation Banner
  doc.setDrawColor(30, 41, 59);
  doc.setLineWidth(0.6);
  doc.line(margin, 12, pageWidth - margin, 12);

  doc.setFontSize(10);
  doc.setFont('times', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('NATIONAL METROLOGY & WEIGHING INSTRUMENT BUREAU', pageWidth / 2, 17, { align: 'center' });

  doc.setFontSize(8);
  doc.setFont('times', 'italic');
  doc.setTextColor(71, 85, 105);
  doc.text(
    `VERIFICATION REPORT CONTINUATION • Report No: ${report.reportNumber} • Serial No: ${report.serialNumber}`,
    pageWidth / 2,
    22,
    { align: 'center' }
  );

  doc.setLineWidth(0.3);
  doc.line(margin, 25, pageWidth - margin, 25);
  curY = 31;

  // Helper to ensure vertical room on page
  const ensureSpace = (neededHeight) => {
    if (curY + neededHeight > pageHeight - margin - 15) {
      doc.addPage();
      doc.setDrawColor(30, 41, 59);
      doc.setLineWidth(0.6);
      doc.line(margin, 12, pageWidth - margin, 12);

      doc.setFontSize(10);
      doc.setFont('times', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('NATIONAL METROLOGY & WEIGHING INSTRUMENT BUREAU', pageWidth / 2, 17, { align: 'center' });

      doc.setFontSize(8);
      doc.setFont('times', 'italic');
      doc.setTextColor(71, 85, 105);
      doc.text(
        `VERIFICATION REPORT CONTINUATION • Report No: ${report.reportNumber} • Serial No: ${report.serialNumber}`,
        pageWidth / 2,
        22,
        { align: 'center' }
      );

      doc.setLineWidth(0.3);
      doc.line(margin, 25, pageWidth - margin, 25);
      curY = 31;
    }
  };

  // --- 4. TARE FUNCTION TEST ---
  ensureSpace(30);
  doc.setFontSize(10);
  doc.setFont('times', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('4. TARE FUNCTION TEST (Formula: Expected Net = Gross - Tare; Error = Indicated Net - Expected Net)', margin, curY);
  curY += 3;

  const tareFuncRows = (report.tests?.tareFunction?.observations || []).map((o) => [
    o.seq || 1,
    `${o.grossLoad} g`,
    `${o.tareLoad} g`,
    `${o.expectedNet} g`,
    `${o.indicatedNet} g`,
    o.error !== null ? `${o.error >= 0 ? '+' : ''}${o.error} g` : 'N/A',
    `±${report.tests?.tareFunction?.tolerance || 5} g`,
    o.pass ? 'PASS' : o.status || 'FAIL',
  ]);

  autoTable(doc, {
    startY: curY,
    margin: { left: margin, right: margin },
    head: [['Seq', 'Gross Load', 'Tare Load', 'Expected Net', 'Indicated Net', 'Error', 'Tolerance', 'Result']],
    body: tareFuncRows.length > 0 ? tareFuncRows : [['1', 'N/A', 'N/A', 'N/A', 'N/A', 'N/A', '±5 g', 'NOT_EVALUATED']],
    theme: 'grid',
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontSize: 8,
      font: 'times',
      fontStyle: 'bold',
      halign: 'center',
    },
    bodyStyles: {
      fontSize: 7.5,
      font: 'times',
      textColor: [30, 41, 59],
      halign: 'center',
    },
    columnStyles: {
      0: { cellWidth: 12 },
      1: { cellWidth: 26 },
      2: { cellWidth: 26 },
      3: { cellWidth: 26 },
      4: { cellWidth: 26 },
      5: { cellWidth: 22 },
      6: { cellWidth: 24 },
      7: { cellWidth: 20, fontStyle: 'bold' },
    },
    styles: { cellPadding: 1.5, lineColor: [203, 213, 225], lineWidth: 0.2 },
  });

  curY = doc.lastAutoTable.finalY + 4;
  doc.setFontSize(8);
  doc.setFont('times', 'bold');
  doc.text(
    `Tare Function Result: ${report.tests?.tareFunction?.result || 'N/A'} (Tolerance Limit: ±${report.tests?.tareFunction?.tolerance || 5} g)`,
    margin,
    curY
  );
  curY += 7;

  // --- 5. TARE SETTING ACCURACY (SIMPLIFIED PROJECT METHOD) ---
  ensureSpace(30);
  doc.setFontSize(10);
  doc.setFont('times', 'bold');
  doc.text('5. TARE SETTING ACCURACY — SIMPLIFIED (Formula: Tare Setting Error = Observed Residual Error)', margin, curY);
  curY += 3;

  const tareSetRows = (report.tests?.tareSetting?.observations || []).map((o) => [
    o.seq || 1,
    `${o.tareLoad} g`,
    `${o.observedResidual} g`,
    `${o.additionalLoad || 0} g`,
    o.error !== null ? `${o.error >= 0 ? '+' : ''}${o.error} g` : 'N/A',
    `±${report.tests?.tareSetting?.tolerance || 5} g`,
    o.pass ? 'PASS' : o.status || 'FAIL',
  ]);

  autoTable(doc, {
    startY: curY,
    margin: { left: margin, right: margin },
    head: [['Seq', 'Applied Tare', 'Observed Residual', 'Additional Load', 'Calculated Error', 'Tolerance', 'Result']],
    body: tareSetRows.length > 0 ? tareSetRows : [['1', 'N/A', 'N/A', 'N/A', 'N/A', '±5 g', 'NOT_EVALUATED']],
    theme: 'grid',
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontSize: 8,
      font: 'times',
      fontStyle: 'bold',
      halign: 'center',
    },
    bodyStyles: {
      fontSize: 7.5,
      font: 'times',
      textColor: [30, 41, 59],
      halign: 'center',
    },
    columnStyles: {
      0: { cellWidth: 12 },
      1: { cellWidth: 30 },
      2: { cellWidth: 32 },
      3: { cellWidth: 30 },
      4: { cellWidth: 28 },
      5: { cellWidth: 28 },
      6: { cellWidth: 22, fontStyle: 'bold' },
    },
    styles: { cellPadding: 1.5, lineColor: [203, 213, 225], lineWidth: 0.2 },
  });

  curY = doc.lastAutoTable.finalY + 4;
  doc.setFontSize(8);
  doc.setFont('times', 'bold');
  doc.text(
    `Tare Setting Result: ${report.tests?.tareSetting?.result || 'N/A'} (Tolerance Limit: ±${report.tests?.tareSetting?.tolerance || 5} g) [Simplified Project Method]`,
    margin,
    curY
  );
  curY += 7;

  // --- 6. DISCRIMINATION TEST (SIMPLIFIED CHECK VS INTERVAL D) ---
  ensureSpace(30);
  doc.setFontSize(10);
  doc.setFont('times', 'bold');
  doc.text('6. DISCRIMINATION TEST — SIMPLIFIED (Formula: Indication Change = Final - Initial vs d = 10 g)', margin, curY);
  curY += 3;

  const discRows = (report.tests?.discrimination?.observations || []).map((o) => [
    o.seq || 1,
    `${o.initialLoad} g`,
    `${o.initialIndication} g`,
    `${o.additionalLoad} g`,
    `${o.finalIndication} g`,
    o.indicationChange !== null ? `${o.indicationChange} g` : 'N/A',
    o.expectedChange !== null ? `${o.expectedChange} g` : (o.scaleIntervalD ? `${o.scaleIntervalD} g` : '10 g'),
    o.difference !== null ? `${o.difference} g` : 'N/A',
    o.pass ? 'PASS' : o.status || 'FAIL',
  ]);

  autoTable(doc, {
    startY: curY,
    margin: { left: margin, right: margin },
    head: [['Seq', 'Initial Load', 'Initial Ind', 'Added Load', 'Final Ind', 'Change', 'Expected (d)', 'Diff', 'Result']],
    body: discRows.length > 0 ? discRows : [['1', 'N/A', 'N/A', 'N/A', 'N/A', 'N/A', '10 g', 'N/A', 'NOT_EVALUATED']],
    theme: 'grid',
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontSize: 8,
      font: 'times',
      fontStyle: 'bold',
      halign: 'center',
    },
    bodyStyles: {
      fontSize: 7.5,
      font: 'times',
      textColor: [30, 41, 59],
      halign: 'center',
    },
    columnStyles: {
      0: { cellWidth: 10 },
      1: { cellWidth: 22 },
      2: { cellWidth: 22 },
      3: { cellWidth: 20 },
      4: { cellWidth: 22 },
      5: { cellWidth: 22 },
      6: { cellWidth: 22 },
      7: { cellWidth: 22 },
      8: { cellWidth: 20, fontStyle: 'bold' },
    },
    styles: { cellPadding: 1.5, lineColor: [203, 213, 225], lineWidth: 0.2 },
  });

  curY = doc.lastAutoTable.finalY + 4;
  doc.setFontSize(8);
  doc.setFont('times', 'bold');
  doc.text(
    `Discrimination Result: ${report.tests?.discrimination?.result || 'N/A'} (Tolerance Limit: <= ${report.tests?.discrimination?.tolerance || 5} g vs d=${report.tests?.discrimination?.scaleIntervalD || 10} g) [Simplified Check]`,
    margin,
    curY
  );
  curY += 7;

  // --- 7. ZERO RETURN TEST ---
  ensureSpace(30);
  doc.setFontSize(10);
  doc.setFont('times', 'bold');
  doc.text('7. ZERO RETURN TEST (Formula: Zero Return Error = |Final Zero Indication - Initial Zero Indication|)', margin, curY);
  curY += 3;

  const zeroRows = (report.tests?.zeroReturn?.observations || []).map((o) => [
    o.seq || 1,
    `${o.initialZero} g`,
    `${o.appliedLoad} g`,
    `${o.durationMinutes} min`,
    `${o.finalZero} g`,
    o.zeroReturnError !== null ? `${o.zeroReturnError} g` : 'N/A',
    `±${report.tests?.zeroReturn?.tolerance || 5} g`,
    o.pass ? 'PASS' : o.status || 'FAIL',
  ]);

  autoTable(doc, {
    startY: curY,
    margin: { left: margin, right: margin },
    head: [['Seq', 'Initial Zero', 'Applied Load', 'Duration', 'Final Zero', 'Zero Drift Error', 'Acceptance Limit', 'Result']],
    body: zeroRows.length > 0 ? zeroRows : [['1', 'N/A', 'N/A', 'N/A', 'N/A', 'N/A', '±5 g', 'NOT_EVALUATED']],
    theme: 'grid',
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontSize: 8,
      font: 'times',
      fontStyle: 'bold',
      halign: 'center',
    },
    bodyStyles: {
      fontSize: 7.5,
      font: 'times',
      textColor: [30, 41, 59],
      halign: 'center',
    },
    columnStyles: {
      0: { cellWidth: 12 },
      1: { cellWidth: 24 },
      2: { cellWidth: 26 },
      3: { cellWidth: 20 },
      4: { cellWidth: 24 },
      5: { cellWidth: 28 },
      6: { cellWidth: 28 },
      7: { cellWidth: 20, fontStyle: 'bold' },
    },
    styles: { cellPadding: 1.5, lineColor: [203, 213, 225], lineWidth: 0.2 },
  });

  curY = doc.lastAutoTable.finalY + 4;
  doc.setFontSize(8);
  doc.setFont('times', 'bold');
  doc.text(
    `Zero Return Result: ${report.tests?.zeroReturn?.result || 'N/A'} (Tolerance Limit: ±${report.tests?.zeroReturn?.tolerance || 5} g)`,
    margin,
    curY
  );
  curY += 7;

  // --- INSPECTOR ATTESTATION & SIGN-OFF BOX ---
  ensureSpace(42);
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.3);
  doc.rect(margin, curY, pageWidth - margin * 2, 28);

  doc.setFontSize(8);
  doc.setFont('times', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Inspector Review & Attestation Remarks:', margin + 3, curY + 5);

  doc.setFont('times', 'normal');
  doc.setTextColor(51, 65, 85);
  const commentLines = doc.splitTextToSize(
    report.inspectorComments || 'All evaluation criteria have been inspected and confirmed in compliance with statutory metrology tolerances.',
    pageWidth - margin * 2 - 6
  );
  doc.text(commentLines, margin + 3, curY + 10);

  doc.setFont('times', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(`Testing Lab Officer: ${report.labAssistant || 'Laboratory Officer'} (${report.testDate})`, margin + 3, curY + 20);
  doc.text(`Authorized Inspector: ${report.inspector || 'Certified Inspector'} (${report.approvalDate || report.testDate})`, margin + 3, curY + 25);

  // Multi-page footer
  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFontSize(7);
    doc.setFont('times', 'italic');
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Official Verification Document ID: ${report.reportNumber} • Page ${p} of ${totalPages} • Generated on ${new Date().toISOString()} • Confidential & Proprietary`,
      pageWidth / 2,
      pageHeight - 6,
      { align: 'center' }
    );
  }

  // Trigger browser download
  doc.save(`${report.reportNumber}_${report.serialNumber}.pdf`);
}
