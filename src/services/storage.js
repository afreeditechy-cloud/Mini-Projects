/**
 * NAWI Evaluation - Central Storage Service
 * Manages all persistent state in browser localStorage with safe seeding,
 * error handling, entity queries, and administrative reset.
 */

import {
  INITIAL_USERS,
  INITIAL_MANUFACTURERS,
  INITIAL_INSTRUMENTS,
  INITIAL_REFERENCE_WEIGHTS,
  INITIAL_ACCEPTANCE_LIMITS,
  INITIAL_APPLICATIONS,
  INITIAL_TEST_SESSIONS,
  INITIAL_REPORTS,
} from '../data/initialData';

const STORAGE_KEYS = {
  USERS: 'nawi_users',
  MANUFACTURERS: 'nawi_manufacturers',
  INSTRUMENTS: 'nawi_instruments',
  WEIGHTS: 'nawi_reference_weights',
  LIMITS: 'nawi_acceptance_limits',
  APPLICATIONS: 'nawi_applications',
  SESSIONS: 'nawi_test_sessions',
  REPORTS: 'nawi_reports',
  AUTH: 'nawi_auth_session',
  INITIALIZED: 'nawi_data_initialized_v1',
};

// Internal safe getItem parser
function safeGet(key, fallback) {
  try {
    const item = localStorage.getItem(key);
    if (!item) return fallback;
    return JSON.parse(item);
  } catch (err) {
    console.error(`[StorageService] Failed parsing localStorage key "${key}":`, err);
    return fallback;
  }
}

// Internal safe setItem
function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.error(`[StorageService] Failed writing to localStorage key "${key}":`, err);
    return false;
  }
}

/**
 * Initialize storage with default seed data if not previously initialized.
 * Does not overwrite existing user edits on page reload.
 */
export function initializeStorage() {
  const isInitialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
  if (!isInitialized) {
    resetToSampleData();
  }
}

/**
 * Reset all storage to factory sample seed data.
 * Strictly callable via Admin action with confirmation.
 */
export function resetToSampleData() {
  safeSet(STORAGE_KEYS.USERS, INITIAL_USERS);
  safeSet(STORAGE_KEYS.MANUFACTURERS, INITIAL_MANUFACTURERS);
  safeSet(STORAGE_KEYS.INSTRUMENTS, INITIAL_INSTRUMENTS);
  safeSet(STORAGE_KEYS.WEIGHTS, INITIAL_REFERENCE_WEIGHTS);
  safeSet(STORAGE_KEYS.LIMITS, INITIAL_ACCEPTANCE_LIMITS);
  safeSet(STORAGE_KEYS.APPLICATIONS, INITIAL_APPLICATIONS);
  safeSet(STORAGE_KEYS.SESSIONS, INITIAL_TEST_SESSIONS);
  safeSet(STORAGE_KEYS.REPORTS, INITIAL_REPORTS);
  localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  console.log('[StorageService] Factory sample data restored.');
}

// ================= USER OPERATIONS =================
export function getUsers() {
  return safeGet(STORAGE_KEYS.USERS, INITIAL_USERS);
}

export function saveUser(user) {
  const users = getUsers();
  const newUser = {
    ...user,
    id: user.id || `USR-${String(Date.now()).slice(-4)}`,
    status: user.status || 'active',
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  safeSet(STORAGE_KEYS.USERS, users);
  return newUser;
}

export function updateUser(id, updates) {
  const users = getUsers();
  const index = users.findIndex((u) => u.id === id);
  if (index !== -1) {
    users[index] = { ...users[index], ...updates, updatedAt: new Date().toISOString() };
    safeSet(STORAGE_KEYS.USERS, users);
    return users[index];
  }
  return null;
}

export function toggleUserStatus(id) {
  const users = getUsers();
  const index = users.findIndex((u) => u.id === id);
  if (index !== -1) {
    users[index].status = users[index].status === 'active' ? 'inactive' : 'active';
    users[index].updatedAt = new Date().toISOString();
    safeSet(STORAGE_KEYS.USERS, users);
    return users[index];
  }
  return null;
}

// ================= MANUFACTURER OPERATIONS =================
export function getManufacturers() {
  return safeGet(STORAGE_KEYS.MANUFACTURERS, INITIAL_MANUFACTURERS);
}

export function saveManufacturer(mfr) {
  const list = getManufacturers();
  const newMfr = {
    ...mfr,
    id: mfr.id || `MFR-${String(list.length + 1).padStart(3, '0')}`,
    createdAt: new Date().toISOString(),
  };
  list.push(newMfr);
  safeSet(STORAGE_KEYS.MANUFACTURERS, list);
  return newMfr;
}

export function updateManufacturer(id, updates) {
  const list = getManufacturers();
  const idx = list.findIndex((m) => m.id === id);
  if (idx !== -1) {
    list[idx] = { ...list[idx], ...updates, updatedAt: new Date().toISOString() };
    safeSet(STORAGE_KEYS.MANUFACTURERS, list);
    return list[idx];
  }
  return null;
}

// ================= INSTRUMENT OPERATIONS =================
export function getInstruments() {
  return safeGet(STORAGE_KEYS.INSTRUMENTS, INITIAL_INSTRUMENTS);
}

export function saveInstrument(inst) {
  const list = getInstruments();
  const newInst = {
    ...inst,
    id: inst.id || `INST-${String(list.length + 1).padStart(3, '0')}`,
    createdAt: new Date().toISOString(),
  };
  list.push(newInst);
  safeSet(STORAGE_KEYS.INSTRUMENTS, list);
  return newInst;
}

export function updateInstrument(id, updates) {
  const list = getInstruments();
  const idx = list.findIndex((i) => i.id === id);
  if (idx !== -1) {
    list[idx] = { ...list[idx], ...updates, updatedAt: new Date().toISOString() };
    safeSet(STORAGE_KEYS.INSTRUMENTS, list);
    return list[idx];
  }
  return null;
}

// ================= REFERENCE WEIGHT OPERATIONS =================
export function getReferenceWeights() {
  return safeGet(STORAGE_KEYS.WEIGHTS, INITIAL_REFERENCE_WEIGHTS);
}

/**
 * Returns only active reference weights for test observation dropdowns.
 */
export function getActiveReferenceWeights() {
  const weights = getReferenceWeights();
  return weights.filter((w) => w.status === 'active');
}

export function saveReferenceWeight(weight) {
  const list = getReferenceWeights();
  const newWeight = {
    ...weight,
    id: weight.id?.trim() || `WT-${String(list.length + 1).padStart(3, '0')}`,
    nominalValue: Number(weight.nominalValue),
    calibratedValue: Number(weight.calibratedValue),
    unit: weight.unit || 'g',
    status: weight.status || 'active',
    createdAt: new Date().toISOString(),
  };
  list.push(newWeight);
  safeSet(STORAGE_KEYS.WEIGHTS, list);
  return newWeight;
}

export function updateReferenceWeight(id, updates) {
  const list = getReferenceWeights();
  const idx = list.findIndex((w) => w.id === id);
  if (idx !== -1) {
    list[idx] = {
      ...list[idx],
      ...updates,
      nominalValue: updates.nominalValue !== undefined ? Number(updates.nominalValue) : list[idx].nominalValue,
      calibratedValue: updates.calibratedValue !== undefined ? Number(updates.calibratedValue) : list[idx].calibratedValue,
      updatedAt: new Date().toISOString(),
    };
    safeSet(STORAGE_KEYS.WEIGHTS, list);
    return list[idx];
  }
  return null;
}

export function toggleWeightStatus(id) {
  const list = getReferenceWeights();
  const idx = list.findIndex((w) => w.id === id);
  if (idx !== -1) {
    list[idx].status = list[idx].status === 'active' ? 'inactive' : 'active';
    list[idx].updatedAt = new Date().toISOString();
    safeSet(STORAGE_KEYS.WEIGHTS, list);
    return list[idx];
  }
  return null;
}

// ================= ACCEPTANCE LIMITS =================
export function getAcceptanceLimits() {
  const stored = safeGet(STORAGE_KEYS.LIMITS, INITIAL_ACCEPTANCE_LIMITS);
  return {
    ...INITIAL_ACCEPTANCE_LIMITS,
    ...stored,
    accuracyTolerance: Number(stored?.accuracyTolerance ?? INITIAL_ACCEPTANCE_LIMITS.accuracyTolerance),
    repeatabilityMaxRange: Number(stored?.repeatabilityMaxRange ?? INITIAL_ACCEPTANCE_LIMITS.repeatabilityMaxRange),
    eccentricityMaxDifference: Number(stored?.eccentricityMaxDifference ?? INITIAL_ACCEPTANCE_LIMITS.eccentricityMaxDifference),
    tareFunctionTolerance: Number(stored?.tareFunctionTolerance ?? INITIAL_ACCEPTANCE_LIMITS.tareFunctionTolerance),
    tareSettingTolerance: Number(stored?.tareSettingTolerance ?? INITIAL_ACCEPTANCE_LIMITS.tareSettingTolerance),
    discriminationTolerance: Number(stored?.discriminationTolerance ?? INITIAL_ACCEPTANCE_LIMITS.discriminationTolerance),
    zeroReturnTolerance: Number(stored?.zeroReturnTolerance ?? INITIAL_ACCEPTANCE_LIMITS.zeroReturnTolerance),
  };
}

export function updateAcceptanceLimits(newLimits, updatedBy = 'Admin') {
  const current = getAcceptanceLimits();
  const updated = {
    ...current,
    accuracyTolerance: Number(newLimits.accuracyTolerance),
    repeatabilityMaxRange: Number(newLimits.repeatabilityMaxRange),
    eccentricityMaxDifference: Number(newLimits.eccentricityMaxDifference),
    tareFunctionTolerance: Number(newLimits.tareFunctionTolerance ?? current.tareFunctionTolerance),
    tareSettingTolerance: Number(newLimits.tareSettingTolerance ?? current.tareSettingTolerance),
    discriminationTolerance: Number(newLimits.discriminationTolerance ?? current.discriminationTolerance),
    zeroReturnTolerance: Number(newLimits.zeroReturnTolerance ?? current.zeroReturnTolerance),
    unit: 'g',
    lastUpdatedBy: updatedBy,
    lastUpdatedAt: new Date().toISOString(),
  };
  safeSet(STORAGE_KEYS.LIMITS, updated);
  return updated;
}

// ================= APPLICATIONS =================
export function getApplications() {
  return safeGet(STORAGE_KEYS.APPLICATIONS, INITIAL_APPLICATIONS);
}

export function getApplicationById(id) {
  const apps = getApplications();
  return apps.find((a) => a.id === id || a.applicationNumber === id) || null;
}

export function generateApplicationNumber() {
  const apps = getApplications();
  const year = new Date().getFullYear();
  const nextSeq = apps.length + 1;
  return `APP-${year}-${String(nextSeq).padStart(4, '0')}`;
}

export function saveApplication(appData) {
  const apps = getApplications();
  const appNumber = appData.applicationNumber || generateApplicationNumber();
  const newApp = {
    ...appData,
    id: appNumber,
    applicationNumber: appNumber,
    status: appData.status || 'DRAFT', // DRAFT | SUBMITTED | IN_PROGRESS | UNDER_REVIEW | APPROVED | REJECTED
    createdAt: new Date().toISOString(),
  };
  apps.unshift(newApp);
  safeSet(STORAGE_KEYS.APPLICATIONS, apps);
  return newApp;
}

export function updateApplication(id, updates) {
  const apps = getApplications();
  const idx = apps.findIndex((a) => a.id === id || a.applicationNumber === id);
  if (idx !== -1) {
    apps[idx] = { ...apps[idx], ...updates, updatedAt: new Date().toISOString() };
    safeSet(STORAGE_KEYS.APPLICATIONS, apps);
    return apps[idx];
  }
  return null;
}

// ================= TEST SESSIONS =================
export function getTestSessions() {
  return safeGet(STORAGE_KEYS.SESSIONS, INITIAL_TEST_SESSIONS);
}

export function getTestSessionByApplicationId(appId) {
  const sessions = getTestSessions();
  return sessions.find((s) => s.applicationId === appId || s.applicationNumber === appId) || null;
}

export function saveTestSession(session) {
  const sessions = getTestSessions();
  const idx = sessions.findIndex((s) => s.id === session.id || s.applicationId === session.applicationId);
  if (idx !== -1) {
    sessions[idx] = { ...sessions[idx], ...session, updatedAt: new Date().toISOString() };
    safeSet(STORAGE_KEYS.SESSIONS, sessions);
    return sessions[idx];
  } else {
    const newSession = {
      ...session,
      id: session.id || `SESS-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    sessions.unshift(newSession);
    safeSet(STORAGE_KEYS.SESSIONS, sessions);
    return newSession;
  }
}

// ================= REPORTS =================
export function getReports() {
  return safeGet(STORAGE_KEYS.REPORTS, INITIAL_REPORTS);
}

export function getReportByApplicationId(appId) {
  const reports = getReports();
  return reports.find((r) => r.applicationId === appId || r.applicationNumber === appId) || null;
}

export function getReportByReportNumber(reportNumber) {
  const reports = getReports();
  return reports.find((r) => r.reportNumber === reportNumber) || null;
}

export function generateReportNumber() {
  const reports = getReports();
  const year = new Date().getFullYear();
  const nextSeq = reports.length + 1;
  return `REP-${year}-${String(nextSeq).padStart(4, '0')}`;
}

export function saveReport(report) {
  const reports = getReports();
  const reportNumber = report.reportNumber || generateReportNumber();
  const newReport = {
    ...report,
    reportNumber,
    createdAt: new Date().toISOString(),
  };
  const idx = reports.findIndex((r) => r.reportNumber === reportNumber || r.applicationId === report.applicationId);
  if (idx !== -1) {
    reports[idx] = newReport;
  } else {
    reports.unshift(newReport);
  }
  safeSet(STORAGE_KEYS.REPORTS, reports);
  return newReport;
}

// ================= AUTH SESSION =================
export function getStoredAuth() {
  return safeGet(STORAGE_KEYS.AUTH, null);
}

export function setStoredAuth(user) {
  if (user) {
    safeSet(STORAGE_KEYS.AUTH, user);
  } else {
    localStorage.removeItem(STORAGE_KEYS.AUTH);
  }
}
