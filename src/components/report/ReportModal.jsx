import React, { useState } from 'react';
import Modal from '../common/Modal';
import PrintableReport from './PrintableReport';
import { downloadReportPDF } from '../../services/reportService';
import { Printer, Download, CheckCircle2 } from 'lucide-react';

export default function ReportModal({ isOpen, onClose, report, onToast }) {
  const [downloading, setDownloading] = useState(false);

  if (!report) return null;

  const handleDownload = async () => {
    try {
      setDownloading(true);
      await downloadReportPDF(report);
      if (onToast) onToast('Report PDF downloaded successfully.', 'success');
    } catch (err) {
      console.error('Failed downloading PDF:', err);
      if (onToast) onToast('Failed generating PDF report.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const footer = (
    <>
      <button type="button" className="btn btn-outline" onClick={onClose}>
        Close
      </button>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={handlePrint}
        title="Print official document"
      >
        <Printer size={16} />
        <span>Print Report</span>
      </button>
      <button
        type="button"
        className="btn btn-primary"
        onClick={handleDownload}
        disabled={downloading}
      >
        <Download size={16} />
        <span>{downloading ? 'Generating PDF...' : 'Download PDF'}</span>
      </button>
    </>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Certificate: ${report.reportNumber} - ${report.instrumentName}`}
      footer={footer}
      size="xl"
    >
      <div style={{ marginBottom: '1rem' }} className="no-print">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc', padding: '0.75rem 1rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
          <div>
            <span style={{ fontWeight: 600, color: '#0f172a' }}>Approved Official Verification Certificate</span>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
              Instrument: {report.model} ({report.serialNumber}) • Issued by: {report.inspector}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="button" className="btn btn-sm btn-secondary" onClick={handlePrint}>
              <Printer size={14} /> Print
            </button>
            <button type="button" className="btn btn-sm btn-primary" onClick={handleDownload} disabled={downloading}>
              <Download size={14} /> Download PDF
            </button>
          </div>
        </div>
      </div>

      <PrintableReport report={report} />
    </Modal>
  );
}
