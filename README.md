# NAWI Evaluation - Non-Automatic Weighing Instrument System

A complete, polished, responsive web application for managing Non-Automatic Weighing Instrument (NAWI) laboratory evaluations.

Built with **React**, **Vite**, **CSS**, **Browser localStorage**, **jsPDF**, and **QR Code generation**.

---

## 🚀 Quick Start

Run the application locally:

```bash
npm install
npm run dev
```

Run test suite:

```bash
npm test
```

Build for production:

```bash
npm run build
```

---

## 👥 Prototype User Accounts & Roles

The system provides 4 preloaded role accounts available on the login screen with quick-fill shortcut buttons:

| Role | Username / Email | Password | Responsibilities |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@nawi.com` | `admin123` | System management, users, manufacturers, instruments, reference weights, limits, reset sample data |
| **Manufacturer** | `afreedi` | `manufacturer123` | Create applications, select instruments, submit to lab, view progress, download & print approved certificates |
| **Lab Assistant** | `labassistant@nawi.com` | `lab123` | Conduct Accuracy, Repeatability, and Eccentricity tests, calculate metrological errors, submit sessions |
| **Inspector** | `inspector@nawi.com` | `inspector123` | Inspect test observations, review formulas & tolerance margins, approve or reject sessions, issue certificates |

> **Tip:** You can also instantly switch between roles during evaluation using the **"Switch Role"** dropdown located in the top navigation bar.

---

## 🔬 Metrological Evaluation Tests

The evaluation consists strictly of **three tests** (Zero Setting is omitted):

### 1. Accuracy of Indication
- **Formula:** $\text{Error} = \text{Indication} - \text{Reference Load}$; $\text{Absolute Error} = |\text{Error}|$
- **Tolerance Limit:** Configured by Admin (Default: $\pm 5\text{ g}$)
- **Pass Rule:** Every evaluated observation must have $\text{Absolute Error} \le \text{Tolerance}$

### 2. Repeatability
- **Two Series:** 50% Capacity ($15\,000\text{ g}$) and Near Maximum Capacity ($20\,000\text{ g}$)
- **Formula:** $\text{Range} = \max(\text{Indication}) - \min(\text{Indication})$
- **Range Limit:** Configured by Admin (Default: $\le 10\text{ g}$)
- **Pass Rule:** Both series ranges must be $\le \text{Limit}$ with 5 valid readings each

### 3. Eccentricity
- **Four Positions:** Front Left (FL), Front Right (FR), Rear Left (RL), Rear Right (RR) with $10\,000\text{ g}$ load
- **Formula:** $\text{Difference} = \max(\text{Indication}) - \min(\text{Indication})$
- **Difference Limit:** Configured by Admin (Default: $\le 10\text{ g}$)
- **Pass Rule:** Difference across all 4 corner positions must be $\le \text{Limit}$

### Overall Calculation Status
- `FAIL`: If any individual test fails.
- `PASS`: If all three tests pass.
- `NOT_EVALUATED`: If any test is not evaluated and none has failed.

---

## 🔄 End-to-End Workflow

1. **Admin Setup**: Admin verifies preloaded manufacturer (`AFREEDI`), instrument (`Precision Scale 3000`), reference weights (`WT-001`, `WT-DEMO-005`, `WT-DEMO-010`, `WT-DEMO-020`), and configured limits.
2. **Manufacturer Application**: Manufacturer creates an application (`APP-2026-XXXX`) for Precision Scale 3000, enters serial number & notes, and submits to the laboratory.
3. **Lab Assistant Evaluation**: Lab Assistant selects the assigned application, opens the 3-step test workflow, enters observations (or clicks *Fill Example Readings*), computes each test, and submits the session.
   - *Note:* Sessions with `NOT_EVALUATED` tests can still be submitted with a documented warning.
4. **Inspector Review**: Inspector reviews observations, formulas, calculations, and tolerance limits.
   - If `NOT_EVALUATED`, the inspector provides an attestation comment before approving.
   - Approval generates an official certificate report (`REP-2026-XXXX`) with a verification QR code.
   - Rejection returns the application to the Lab Assistant for correction.
5. **Manufacturer Report**: Manufacturer accesses the approved certificate, prints the report, or downloads the high-contrast PDF.

---

## 📂 Project Structure

```
src/
├── components/
│   ├── common/             # Sidebar, Topbar, StatCard, StatusBadge, Modal, ConfirmDialog, Toast, EmptyState
│   └── report/             # PrintableReport, ReportModal
├── data/
│   └── initialData.js      # Seed data: AFREEDI, Precision Scale 3000, certified weights, users, sample apps
├── pages/
│   ├── admin/              # AdminDashboard, UserManagement, ManufacturerManagement, InstrumentManagement, WeightManagement, LimitsSettings
│   ├── auth/               # LoginPage (show/hide password, demo credentials shortcuts)
│   ├── inspector/          # InspectorDashboard, ReviewDetail
│   ├── labassistant/       # LabDashboard, EvaluationSession, AccuracyTestForm, RepeatabilityTestForm, EccentricityTestForm
│   └── manufacturer/       # ManufacturerDashboard, ApplicationsList, ApplicationDetails, NewApplicationModal
├── services/
│   ├── authService.js      # Local authentication & role switching
│   ├── calculations.js     # Pure calculation engine (Accuracy, Repeatability, Eccentricity)
│   ├── reportService.js    # PDF generation (jsPDF + autotable) & QR code generator
│   └── storage.js          # Persistent localStorage CRUD & admin reset
├── styles/
│   ├── components.css      # Cards, tables, badges, buttons, modals, toasts
│   ├── forms.css           # Inputs, selects, observation grids, calculation breakdown boxes
│   ├── index.css           # Global tokens, reset, typography
│   ├── layout.css          # Dark navy sidebar, topbar, responsive containers
│   └── report.css          # Printable document & print media queries
├── App.jsx                 # Master application router & state manager
└── main.jsx                # Application entrypoint
```
