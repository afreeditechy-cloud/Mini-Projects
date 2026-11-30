/**
 * NAWI Evaluation System - Initial Seed Data
 * Contains preloaded users, manufacturers, instruments, weights, acceptance limits,
 * and sample evaluation applications.
 */

export const INITIAL_USERS = [
  {
    id: 'USR-001',
    name: 'System Administrator',
    email: 'admin@nawi.com',
    username: 'admin@nawi.com',
    password: 'admin123',
    role: 'admin',
    status: 'active',
    department: 'Metrology Oversight',
    createdAt: '2026-01-10T09:00:00Z',
  },
  {
    id: 'USR-002',
    name: 'Afreedi Weighing Systems',
    email: 'afreedi',
    username: 'afreedi',
    password: 'manufacturer123',
    role: 'manufacturer',
    status: 'active',
    manufacturerId: 'MFR-001',
    department: 'Quality Assurance',
    createdAt: '2026-01-12T10:00:00Z',
  },
  {
    id: 'USR-003',
    name: 'Elena Rostova',
    email: 'labassistant@nawi.com',
    username: 'labassistant@nawi.com',
    password: 'lab123',
    role: 'labassistant',
    status: 'active',
    department: 'Metrology Testing Lab 4',
    createdAt: '2026-01-15T11:00:00Z',
  },
  {
    id: 'USR-004',
    name: 'Dr. Marcus Vance',
    email: 'inspector@nawi.com',
    username: 'inspector@nawi.com',
    password: 'inspector123',
    role: 'inspector',
    status: 'active',
    department: 'Verification & Regulatory Bureau',
    createdAt: '2026-01-15T11:30:00Z',
  },
];

export const INITIAL_MANUFACTURERS = [
  {
    id: 'MFR-001',
    name: 'AFREEDI',
    contactPerson: 'Mohammed Afreedi',
    email: 'contact@afreedi-scales.com',
    phone: '+1 (555) 019-2834',
    address: '742 Metrology Blvd, Suite 400, Industrial Park, North Bay',
    createdAt: '2026-01-12T10:00:00Z',
  },
  {
    id: 'MFR-002',
    name: 'Apex Metrology Instruments',
    contactPerson: 'Sarah Jenkins',
    email: 's.jenkins@apexmetro.com',
    phone: '+1 (555) 438-9102',
    address: '108 Scientific Way, Tech District, Cambridge',
    createdAt: '2026-01-20T14:15:00Z',
  },
];

export const INITIAL_INSTRUMENTS = [
  {
    id: 'INST-001',
    name: 'Precision Scale 3000',
    model: 'PS-3000-X',
    serialNumber: 'SN-2026-PS3K-881',
    manufacturer: 'AFREEDI',
    manufacturerId: 'MFR-001',
    instrumentType: 'Electronic Non-Automatic Weighing Instrument',
    accuracyClass: 'III',
    maxCapacity: 30000, // in grams
    minCapacity: 20,    // in grams
    verificationInterval: 10, // e in grams
    scaleInterval: 10,        // d in grams
    unit: 'g',
    description: 'High-precision industrial bench scale for standard Class III verification.',
    createdAt: '2026-01-12T11:00:00Z',
  },
  {
    id: 'INST-002',
    name: 'Apex Benchmaster 15K',
    model: 'BM-15000',
    serialNumber: 'SN-2026-APX-412',
    manufacturer: 'Apex Metrology Instruments',
    manufacturerId: 'MFR-002',
    instrumentType: 'Benchtop Digital Scale',
    accuracyClass: 'III',
    maxCapacity: 15000,
    minCapacity: 10,
    verificationInterval: 5,
    scaleInterval: 5,
    unit: 'g',
    description: 'Compact trade-approved weighing instrument.',
    createdAt: '2026-01-20T15:00:00Z',
  },
];

export const INITIAL_REFERENCE_WEIGHTS = [
  {
    id: 'WT-001',
    nominalValue: 1000,
    calibratedValue: 1000.002,
    unit: 'g',
    status: 'active', // 'active' | 'inactive'
    calibrationDate: '2026-01-05',
    certificateNumber: 'CAL-2026-091',
  },
  {
    id: 'WT-DEMO-005',
    nominalValue: 5000,
    calibratedValue: 5000.0,
    unit: 'g',
    status: 'active',
    calibrationDate: '2026-01-05',
    certificateNumber: 'CAL-2026-092',
  },
  {
    id: 'WT-DEMO-010',
    nominalValue: 10000,
    calibratedValue: 10000.0,
    unit: 'g',
    status: 'active',
    calibrationDate: '2026-01-05',
    certificateNumber: 'CAL-2026-093',
  },
  {
    id: 'WT-DEMO-020',
    nominalValue: 20000,
    calibratedValue: 20000.0,
    unit: 'g',
    status: 'active',
    calibrationDate: '2026-01-05',
    certificateNumber: 'CAL-2026-094',
  },
];

export const INITIAL_ACCEPTANCE_LIMITS = {
  accuracyTolerance: 5,         // grams
  repeatabilityMaxRange: 10,    // grams
  eccentricityMaxDifference: 10, // grams
  tareFunctionTolerance: 5,     // grams (Test 4)
  tareSettingTolerance: 5,      // grams (Test 5)
  discriminationTolerance: 5,   // grams (Test 6)
  zeroReturnTolerance: 5,       // grams (Test 7)
  unit: 'g',
  lastUpdatedBy: 'System Administrator',
  lastUpdatedAt: '2026-01-10T09:00:00Z',
};

export const INITIAL_APPLICATIONS = [
  {
    id: 'APP-2026-0001',
    applicationNumber: 'APP-2026-0001',
    manufacturer: 'AFREEDI',
    manufacturerId: 'MFR-001',
    instrumentId: 'INST-001',
    instrumentName: 'Precision Scale 3000',
    model: 'PS-3000-X',
    serialNumber: 'SN-2026-PS3K-881',
    applicationDate: '2026-01-18',
    status: 'SUBMITTED', // DRAFT | SUBMITTED | IN_PROGRESS | UNDER_REVIEW | APPROVED | REJECTED
    notes: 'Standard verification evaluation for new production batch 2026/Q1.',
    createdAt: '2026-01-18T10:30:00Z',
    submittedAt: '2026-01-18T11:00:00Z',
  },
  {
    id: 'APP-2026-0002',
    applicationNumber: 'APP-2026-0002',
    manufacturer: 'AFREEDI',
    manufacturerId: 'MFR-001',
    instrumentId: 'INST-001',
    instrumentName: 'Precision Scale 3000',
    model: 'PS-3000-X',
    serialNumber: 'SN-2026-PS3K-882',
    applicationDate: '2026-01-19',
    status: 'UNDER_REVIEW',
    notes: 'Batch verification unit 2 with complete lab session submitted to Inspector.',
    createdAt: '2026-01-19T09:15:00Z',
    submittedAt: '2026-01-19T09:45:00Z',
  },
  {
    id: 'APP-2026-0003',
    applicationNumber: 'APP-2026-0003',
    manufacturer: 'AFREEDI',
    manufacturerId: 'MFR-001',
    instrumentId: 'INST-001',
    instrumentName: 'Precision Scale 3000',
    model: 'PS-3000-X',
    serialNumber: 'SN-2026-PS3K-880',
    applicationDate: '2026-01-15',
    status: 'APPROVED',
    notes: 'Reference unit evaluation for certified quality stamp.',
    createdAt: '2026-01-15T08:00:00Z',
    submittedAt: '2026-01-15T08:30:00Z',
    approvedAt: '2026-01-17T16:20:00Z',
    reportNumber: 'REP-2026-0001',
  },
];

export const INITIAL_TEST_SESSIONS = [
  {
    id: 'SESS-2026-0002',
    applicationId: 'APP-2026-0002',
    applicationNumber: 'APP-2026-0002',
    instrumentId: 'INST-001',
    instrumentName: 'Precision Scale 3000',
    serialNumber: 'SN-2026-PS3K-882',
    labAssistantName: 'Elena Rostova',
    labAssistantId: 'USR-003',
    status: 'SUBMITTED', // IN_PROGRESS | SUBMITTED | APPROVED | REJECTED
    startedAt: '2026-01-19T10:00:00Z',
    submittedAt: '2026-01-19T14:30:00Z',
    notes: 'All 3 tests conducted at 21.4°C, 48% RH.',
    tests: {
      accuracy: {
        completed: true,
        calculatedAt: '2026-01-19T11:15:00Z',
        result: 'PASS',
        tolerance: 5,
        unit: 'g',
        observations: [
          { seq: 1, condition: 'ZERO', weightId: '', referenceLoad: 0, indication: 0, unit: 'g', error: 0, absError: 0, pass: true },
          { seq: 2, condition: 'INCREASING', weightId: 'WT-001', referenceLoad: 1000, indication: 1000, unit: 'g', error: 0, absError: 0, pass: true },
          { seq: 3, condition: 'INCREASING', weightId: 'WT-DEMO-005', referenceLoad: 5000, indication: 5000, unit: 'g', error: 0, absError: 0, pass: true },
          { seq: 4, condition: 'INCREASING', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: 10000, unit: 'g', error: 0, absError: 0, pass: true },
          { seq: 5, condition: 'INCREASING', weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: 20000, unit: 'g', error: 0, absError: 0, pass: true },
        ],
      },
      repeatability: {
        completed: true,
        calculatedAt: '2026-01-19T12:45:00Z',
        result: 'PASS',
        maxRangeLimit: 10,
        unit: 'g',
        series50: {
          loadDescription: '50% Capacity (15000 g)',
          referenceLoad: 15000,
          unit: 'g',
          readings: [
            { rep: 1, weightId: 'WT-DEMO-010 + WT-DEMO-005', referenceLoad: 15000, indication: 15000, unit: 'g' },
            { rep: 2, weightId: 'WT-DEMO-010 + WT-DEMO-005', referenceLoad: 15000, indication: 15000, unit: 'g' },
            { rep: 3, weightId: 'WT-DEMO-010 + WT-DEMO-005', referenceLoad: 15000, indication: 15000, unit: 'g' },
            { rep: 4, weightId: 'WT-DEMO-010 + WT-DEMO-005', referenceLoad: 15000, indication: 15010, unit: 'g' },
            { rep: 5, weightId: 'WT-DEMO-010 + WT-DEMO-005', referenceLoad: 15000, indication: 15000, unit: 'g' },
          ],
          max: 15010,
          min: 15000,
          range: 10,
          pass: true,
        },
        seriesNearMax: {
          loadDescription: 'Near Maximum Capacity (20000 g)',
          referenceLoad: 20000,
          unit: 'g',
          readings: [
            { rep: 1, weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: 20000, unit: 'g' },
            { rep: 2, weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: 20000, unit: 'g' },
            { rep: 3, weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: 20000, unit: 'g' },
            { rep: 4, weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: 20000, unit: 'g' },
            { rep: 5, weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: 20000, unit: 'g' },
          ],
          max: 20000,
          min: 20000,
          range: 0,
          pass: true,
        },
      },
      eccentricity: {
        completed: true,
        calculatedAt: '2026-01-19T13:30:00Z',
        result: 'PASS',
        maxDifferenceLimit: 10,
        unit: 'g',
        referenceLoad: 10000,
        readings: [
          { position: 'FL', label: 'Front Left', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: 10000, unit: 'g' },
          { position: 'FR', label: 'Front Right', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: 10010, unit: 'g' },
          { position: 'RL', label: 'Rear Left', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: 10000, unit: 'g' },
          { position: 'RR', label: 'Rear Right', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: 9990, unit: 'g' },
        ],
        max: 10010,
        min: 9990,
        difference: 20,
      },
      tareFunction: {
        completed: true,
        calculatedAt: '2026-01-19T13:45:00Z',
        result: 'PASS',
        tolerance: 5,
        unit: 'g',
        observations: [
          { seq: 1, grossLoad: 15000, tareLoad: 5000, expectedNet: 10000, indicatedNet: 10000, unit: 'g', error: 0, absError: 0, pass: true },
        ],
      },
      tareSetting: {
        completed: true,
        calculatedAt: '2026-01-19T13:55:00Z',
        result: 'PASS',
        tolerance: 5,
        unit: 'g',
        observations: [
          { seq: 1, tareLoad: 5000, observedResidual: 0, additionalLoad: 0, unit: 'g', error: 0, absError: 0, pass: true },
        ],
      },
      discrimination: {
        completed: true,
        calculatedAt: '2026-01-19T14:05:00Z',
        result: 'PASS',
        tolerance: 5,
        scaleIntervalD: 10,
        unit: 'g',
        observations: [
          { seq: 1, initialLoad: 10000, initialIndication: 10000, scaleIntervalD: 10, additionalLoad: 14, finalIndication: 10010, indicationChange: 10, expectedChange: 10, difference: 0, pass: true },
        ],
      },
      zeroReturn: {
        completed: true,
        calculatedAt: '2026-01-19T14:20:00Z',
        result: 'PASS',
        tolerance: 5,
        unit: 'g',
        observations: [
          { seq: 1, initialZero: 0, appliedLoad: 20000, durationMinutes: 15, finalZero: 0, zeroReturnError: 0, pass: true },
        ],
      },
    },
    overallResult: 'PASS',
  },
  {
    id: 'SESS-2026-0003',
    applicationId: 'APP-2026-0003',
    applicationNumber: 'APP-2026-0003',
    instrumentId: 'INST-001',
    instrumentName: 'Precision Scale 3000',
    serialNumber: 'SN-2026-PS3K-880',
    labAssistantName: 'Elena Rostova',
    labAssistantId: 'USR-003',
    status: 'APPROVED',
    startedAt: '2026-01-16T09:00:00Z',
    submittedAt: '2026-01-16T15:00:00Z',
    approvedAt: '2026-01-17T16:20:00Z',
    inspectorName: 'Dr. Marcus Vance',
    inspectorId: 'USR-004',
    inspectorDecision: 'APPROVED',
    inspectorComments: 'Verification criteria fully satisfied under standard laboratory atmospheric conditions. Conforms to Accuracy Class III.',
    reportNumber: 'REP-2026-0001',
    tests: {
      accuracy: {
        completed: true,
        calculatedAt: '2026-01-16T10:15:00Z',
        result: 'PASS',
        tolerance: 5,
        unit: 'g',
        observations: [
          { seq: 1, condition: 'ZERO', weightId: '', referenceLoad: 0, indication: 0, unit: 'g', error: 0, absError: 0, pass: true },
          { seq: 2, condition: 'INCREASING', weightId: 'WT-001', referenceLoad: 1000, indication: 1000, unit: 'g', error: 0, absError: 0, pass: true },
          { seq: 3, condition: 'INCREASING', weightId: 'WT-DEMO-005', referenceLoad: 5000, indication: 5000, unit: 'g', error: 0, absError: 0, pass: true },
          { seq: 4, condition: 'INCREASING', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: 10000, unit: 'g', error: 0, absError: 0, pass: true },
          { seq: 5, condition: 'INCREASING', weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: 20000, unit: 'g', error: 0, absError: 0, pass: true },
        ],
      },
      repeatability: {
        completed: true,
        calculatedAt: '2026-01-16T11:30:00Z',
        result: 'PASS',
        maxRangeLimit: 10,
        unit: 'g',
        series50: {
          loadDescription: '50% Capacity (15000 g)',
          referenceLoad: 15000,
          unit: 'g',
          readings: [
            { rep: 1, weightId: 'WT-DEMO-010 + WT-DEMO-005', referenceLoad: 15000, indication: 15000, unit: 'g' },
            { rep: 2, weightId: 'WT-DEMO-010 + WT-DEMO-005', referenceLoad: 15000, indication: 15000, unit: 'g' },
            { rep: 3, weightId: 'WT-DEMO-010 + WT-DEMO-005', referenceLoad: 15000, indication: 15000, unit: 'g' },
            { rep: 4, weightId: 'WT-DEMO-010 + WT-DEMO-005', referenceLoad: 15000, indication: 15000, unit: 'g' },
            { rep: 5, weightId: 'WT-DEMO-010 + WT-DEMO-005', referenceLoad: 15000, indication: 15000, unit: 'g' },
          ],
          max: 15000,
          min: 15000,
          range: 0,
          pass: true,
        },
        seriesNearMax: {
          loadDescription: 'Near Maximum Capacity (20000 g)',
          referenceLoad: 20000,
          unit: 'g',
          readings: [
            { rep: 1, weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: 20000, unit: 'g' },
            { rep: 2, weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: 20000, unit: 'g' },
            { rep: 3, weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: 20000, unit: 'g' },
            { rep: 4, weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: 20000, unit: 'g' },
            { rep: 5, weightId: 'WT-DEMO-020', referenceLoad: 20000, indication: 20000, unit: 'g' },
          ],
          max: 20000,
          min: 20000,
          range: 0,
          pass: true,
        },
      },
      eccentricity: {
        completed: true,
        calculatedAt: '2026-01-16T13:00:00Z',
        result: 'PASS',
        maxDifferenceLimit: 10,
        unit: 'g',
        referenceLoad: 10000,
        readings: [
          { position: 'FL', label: 'Front Left', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: 10000, unit: 'g' },
          { position: 'FR', label: 'Front Right', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: 10005, unit: 'g' },
          { position: 'RL', label: 'Rear Left', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: 10000, unit: 'g' },
          { position: 'RR', label: 'Rear Right', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: 9998, unit: 'g' },
        ],
        max: 10005,
        min: 9998,
        difference: 7,
      },
      tareFunction: {
        completed: true,
        calculatedAt: '2026-01-16T13:30:00Z',
        result: 'PASS',
        tolerance: 5,
        unit: 'g',
        observations: [
          { seq: 1, grossLoad: 15000, tareLoad: 5000, expectedNet: 10000, indicatedNet: 10000, unit: 'g', error: 0, absError: 0, pass: true },
        ],
      },
      tareSetting: {
        completed: true,
        calculatedAt: '2026-01-16T13:45:00Z',
        result: 'PASS',
        tolerance: 5,
        unit: 'g',
        observations: [
          { seq: 1, tareLoad: 5000, observedResidual: 0, additionalLoad: 0, unit: 'g', error: 0, absError: 0, pass: true },
        ],
      },
      discrimination: {
        completed: true,
        calculatedAt: '2026-01-16T14:00:00Z',
        result: 'PASS',
        tolerance: 5,
        scaleIntervalD: 10,
        unit: 'g',
        observations: [
          { seq: 1, initialLoad: 10000, initialIndication: 10000, scaleIntervalD: 10, additionalLoad: 14, finalIndication: 10010, indicationChange: 10, expectedChange: 10, difference: 0, pass: true },
        ],
      },
      zeroReturn: {
        completed: true,
        calculatedAt: '2026-01-16T14:30:00Z',
        result: 'PASS',
        tolerance: 5,
        unit: 'g',
        observations: [
          { seq: 1, initialZero: 0, appliedLoad: 20000, durationMinutes: 15, finalZero: 0, zeroReturnError: 0, pass: true },
        ],
      },
    },
    overallResult: 'PASS',
  },
];

// Note for SESS-2026-0002 eccentricity:
// Readings: FL: 10000, FR: 10005, RL: 10000, RR: 10000 -> Max 10005, Min 10000, Diff 5 <= 10 (PASS)
INITIAL_TEST_SESSIONS[0].tests.eccentricity.readings = [
  { position: 'FL', label: 'Front Left', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: 10000, unit: 'g' },
  { position: 'FR', label: 'Front Right', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: 10005, unit: 'g' },
  { position: 'RL', label: 'Rear Left', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: 10000, unit: 'g' },
  { position: 'RR', label: 'Rear Right', weightId: 'WT-DEMO-010', referenceLoad: 10000, indication: 10000, unit: 'g' },
];
INITIAL_TEST_SESSIONS[0].tests.eccentricity.max = 10005;
INITIAL_TEST_SESSIONS[0].tests.eccentricity.min = 10000;
INITIAL_TEST_SESSIONS[0].tests.eccentricity.difference = 5;

export const INITIAL_REPORTS = [
  {
    reportNumber: 'REP-2026-0001',
    applicationId: 'APP-2026-0003',
    applicationNumber: 'APP-2026-0003',
    sessionId: 'SESS-2026-0003',
    manufacturer: 'AFREEDI',
    instrumentName: 'Precision Scale 3000',
    model: 'PS-3000-X',
    serialNumber: 'SN-2026-PS3K-880',
    accuracyClass: 'III',
    maxCapacity: 30000,
    minCapacity: 20,
    verificationInterval: 10,
    scaleInterval: 10,
    testDate: '2026-01-16',
    approvalDate: '2026-01-17',
    labAssistant: 'Elena Rostova',
    inspector: 'Dr. Marcus Vance',
    inspectorDecision: 'APPROVED',
    inspectorComments: 'Verification criteria fully satisfied under standard laboratory atmospheric conditions. Conforms to Accuracy Class III.',
    overallCalculationResult: 'PASS',
    qrVerificationData: {
      reportNumber: 'REP-2026-0001',
      applicationNumber: 'APP-2026-0003',
      serialNumber: 'SN-2026-PS3K-880',
      decision: 'APPROVED',
      date: '2026-01-17',
      issuedBy: 'NAWI Verification Laboratory Bureau',
      authHash: 'NW-94812-701A-PASS',
    },
    tests: INITIAL_TEST_SESSIONS[1].tests,
  },
];
