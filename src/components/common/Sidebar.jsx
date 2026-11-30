import React from 'react';
import {
  Scale,
  LayoutDashboard,
  Users,
  Building2,
  SlidersHorizontal,
  Weight,
  FileSpreadsheet,
  FlaskConical,
  ClipboardCheck,
  FileCheck2,
  LogOut,
  RotateCcw,
} from 'lucide-react';

export default function Sidebar({
  user,
  activeTab,
  setActiveTab,
  onLogout,
  onResetData,
  mobileOpen,
  closeMobile,
}) {
  const role = user?.role || 'admin';

  // Role-specific navigation items
  const getNavItems = () => {
    switch (role) {
      case 'admin':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'users', label: 'User Management', icon: Users },
          { id: 'manufacturers', label: 'Manufacturers', icon: Building2 },
          { id: 'instruments', label: 'Instruments', icon: Scale },
          { id: 'weights', label: 'Reference Weights', icon: Weight },
          { id: 'limits', label: 'Acceptance Limits', icon: SlidersHorizontal },
        ];
      case 'manufacturer':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'applications', label: 'Evaluation Applications', icon: FileSpreadsheet },
          { id: 'reports', label: 'Approved Reports', icon: FileCheck2 },
        ];
      case 'labassistant':
        return [
          { id: 'dashboard', label: 'Lab Dashboard', icon: LayoutDashboard },
          { id: 'evaluations', label: 'Test Evaluations', icon: FlaskConical },
        ];
      case 'inspector':
        return [
          { id: 'dashboard', label: 'Inspection Dashboard', icon: LayoutDashboard },
          { id: 'reviews', label: 'Pending Reviews', icon: ClipboardCheck },
          { id: 'archive', label: 'Inspection Archive', icon: FileCheck2 },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  const getRoleDisplayName = (r) => {
    switch (r) {
      case 'admin': return 'Administrator';
      case 'manufacturer': return 'Manufacturer';
      case 'labassistant': return 'Lab Assistant';
      case 'inspector': return 'Inspector';
      default: return r;
    }
  };

  return (
    <>
      {mobileOpen && <div className="sidebar-backdrop" onClick={closeMobile} />}
      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        {/* Brand Header */}
        <div className="sidebar-header">
          <div className="sidebar-logo-icon">
            <Scale size={20} />
          </div>
          <div className="sidebar-title-group">
            <h2>NAWI EVALUATION</h2>
            <p>Metrology Lab System</p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="sidebar-nav">
          <div className="sidebar-section-title">Navigation</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(item.id);
                  if (closeMobile) closeMobile();
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}

          {/* Admin Specific Actions */}
          {role === 'admin' && (
            <>
              <div className="sidebar-section-title" style={{ marginTop: '1rem' }}>
                System Maintenance
              </div>
              <button
                type="button"
                className="sidebar-item"
                style={{ color: '#f87171' }}
                onClick={() => {
                  onResetData();
                  if (closeMobile) closeMobile();
                }}
              >
                <RotateCcw size={18} />
                <span>Reset Sample Data</span>
              </button>
            </>
          )}
        </nav>

        {/* User Card & Logout */}
        <div className="sidebar-footer">
          <div className="user-quick-card">
            <div className="user-avatar">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="user-quick-info">
              <div className="user-quick-name">{user?.name || 'User'}</div>
              <div className="user-quick-role">{getRoleDisplayName(role)}</div>
            </div>
            <button
              type="button"
              className="btn btn-icon-only"
              style={{ background: 'transparent', color: '#94a3b8', border: 'none' }}
              onClick={onLogout}
              title="Logout"
              aria-label="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
