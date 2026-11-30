import React from 'react';
import { Menu, ChevronRight, UserCircle, LogOut } from 'lucide-react';
import { DEMO_CREDENTIALS, switchDemoRole } from '../../services/authService';

export default function Topbar({
  user,
  activeTab,
  onSwitchUser,
  onLogout,
  toggleMobile,
}) {
  const getTabLabel = (id) => {
    const map = {
      dashboard: 'Dashboard Overview',
      users: 'User Management',
      manufacturers: 'Manufacturer Directory',
      instruments: 'Instrument Management',
      weights: 'Reference Weights',
      limits: 'Acceptance Limits',
      applications: 'Applications',
      reports: 'Evaluation Reports',
      evaluations: 'Test Evaluations',
      reviews: 'Inspection Reviews',
      archive: 'Inspection Archive',
    };
    return map[id] || id;
  };

  const handleRoleChange = (e) => {
    const newRole = e.target.value;
    if (newRole !== user.role) {
      const switched = switchDemoRole(newRole);
      if (switched && onSwitchUser) {
        onSwitchUser(switched);
      }
    }
  };

  const getRoleBadgeStyle = (role) => {
    switch (role) {
      case 'admin':
        return { bg: '#e0f2fe', color: '#0369a1', label: 'Admin' };
      case 'manufacturer':
        return { bg: '#fef3c7', color: '#b45309', label: 'Manufacturer' };
      case 'labassistant':
        return { bg: '#ccfbf1', color: '#0f766e', label: 'Lab Assistant' };
      case 'inspector':
        return { bg: '#f3e8ff', color: '#7e22ce', label: 'Inspector' };
      default:
        return { bg: '#f1f5f9', color: '#475569', label: role };
    }
  };

  const badge = getRoleBadgeStyle(user?.role);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="topbar-toggle-btn"
          onClick={toggleMobile}
          aria-label="Toggle Navigation"
        >
          <Menu size={20} />
        </button>

        <div className="breadcrumb">
          <span>NAWI System</span>
          <ChevronRight size={14} className="breadcrumb-separator" />
          <span
            style={{
              padding: '0.15rem 0.5rem',
              borderRadius: '4px',
              backgroundColor: badge.bg,
              color: badge.color,
              fontWeight: 600,
              fontSize: '0.75rem',
              textTransform: 'uppercase',
            }}
          >
            {badge.label}
          </span>
          <ChevronRight size={14} className="breadcrumb-separator" />
          <span className="breadcrumb-item active">{getTabLabel(activeTab)}</span>
        </div>
      </div>

      <div className="topbar-right">
        {/* Quick Role Switcher for instant testing */}
        <div className="role-quick-switcher" title="Instantly switch role to test entire workflow">
          <span>Switch Role:</span>
          <select
            className="role-quick-select"
            value={user?.role}
            onChange={handleRoleChange}
          >
            {DEMO_CREDENTIALS.map((c) => (
              <option key={c.role} value={c.role}>
                {c.label} ({c.role})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={onLogout}
          title="Sign out of system"
        >
          <LogOut size={14} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}
