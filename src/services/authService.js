/**
 * NAWI Evaluation - Authentication Service
 * Prototype authentication manager for local role-based access.
 */

import { getUsers, getStoredAuth, setStoredAuth } from './storage';

export const DEMO_CREDENTIALS = [
  {
    role: 'admin',
    label: 'Admin',
    email: 'admin@nawi.com',
    password: 'admin123',
    description: 'System management, users, instruments, weights, limits',
  },
  {
    role: 'manufacturer',
    label: 'Manufacturer',
    email: 'afreedi',
    password: 'manufacturer123',
    description: 'Create & submit applications, view results, print certificates',
  },
  {
    role: 'labassistant',
    label: 'Lab Assistant',
    email: 'labassistant@nawi.com',
    password: 'lab123',
    description: 'Conduct Accuracy, Repeatability, and Eccentricity tests',
  },
  {
    role: 'inspector',
    label: 'Inspector',
    email: 'inspector@nawi.com',
    password: 'inspector123',
    description: 'Verify calculations, approve or reject evaluation sessions',
  },
];

/**
 * Log in a user matching email/username and password.
 */
export function login(identifier, password) {
  const users = getUsers();
  const cleanId = identifier?.trim().toLowerCase();

  const user = users.find(
    (u) =>
      (u.email?.toLowerCase() === cleanId || u.username?.toLowerCase() === cleanId) &&
      u.password === password
  );

  if (!user) {
    return { success: false, error: 'Invalid username/email or password.' };
  }

  if (user.status !== 'active') {
    return { success: false, error: 'This user account is deactivated. Please contact an Administrator.' };
  }

  // Set stored session
  setStoredAuth(user);
  return { success: true, user };
}

/**
 * Log out active user.
 */
export function logout() {
  setStoredAuth(null);
}

/**
 * Retrieve currently logged in user from localStorage.
 */
export function getCurrentUser() {
  return getStoredAuth();
}

/**
 * Helper to quickly switch to a different preloaded demo role for testing.
 */
export function switchDemoRole(targetRole) {
  const users = getUsers();
  const targetUser = users.find((u) => u.role === targetRole && u.status === 'active');
  if (targetUser) {
    setStoredAuth(targetUser);
    return targetUser;
  }
  return null;
}
