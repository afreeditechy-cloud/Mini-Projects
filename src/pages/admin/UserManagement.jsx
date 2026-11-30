import React, { useState } from 'react';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import { UserPlus, Search, Edit2, ShieldAlert, Check, X } from 'lucide-react';
import { saveUser, updateUser, toggleUserStatus } from '../../services/storage';

export default function UserManagement({ users, refreshData, onToast }) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    username: '',
    password: '',
    role: 'labassistant',
    department: '',
  });

  const [confirmToggle, setConfirmToggle] = useState(null);

  const openCreateModal = () => {
    setEditingUser(null);
    setFormData({
      name: '',
      email: '',
      username: '',
      password: '',
      role: 'labassistant',
      department: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name || '',
      email: user.email || '',
      username: user.username || user.email || '',
      password: user.password || '',
      role: user.role || 'labassistant',
      department: user.department || '',
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.password.trim()) {
      onToast('Please fill in Name, Email/Username and Password.', 'error');
      return;
    }

    if (editingUser) {
      updateUser(editingUser.id, {
        ...formData,
        username: formData.username || formData.email,
      });
      onToast(`User "${formData.name}" updated successfully.`, 'success');
    } else {
      saveUser({
        ...formData,
        username: formData.username || formData.email,
        status: 'active',
      });
      onToast(`User "${formData.name}" created successfully.`, 'success');
    }

    setModalOpen(false);
    refreshData();
  };

  const handleToggleStatus = (user) => {
    toggleUserStatus(user.id);
    const newStatus = user.status === 'active' ? 'deactivated' : 'activated';
    onToast(`User "${user.name}" has been ${newStatus}.`, 'info');
    refreshData();
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.department?.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">
          <h1>User Management</h1>
          <p>Administer accounts, role privileges, and verification credentials</p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <UserPlus size={16} />
            <span>Add User</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="filter-bar">
        <div className="search-box">
          <Search size={16} color="#94a3b8" />
          <input
            type="text"
            placeholder="Search by name, email, department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label style={{ fontSize: '0.8rem', color: '#64748b' }}>Filter Role:</label>
          <select
            className="filter-select"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="ALL">All Roles</option>
            <option value="admin">Admin</option>
            <option value="manufacturer">Manufacturer</option>
            <option value="labassistant">Lab Assistant</option>
            <option value="inspector">Inspector</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="table-responsive">
        <table className="data-table">
          <thead>
            <tr>
              <th>User Name</th>
              <th>Email / Identifier</th>
              <th>Assigned Role</th>
              <th>Department / Facility</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <EmptyState
                    title="No users found"
                    description="Try adjusting your search query or role filter."
                  />
                </td>
              </tr>
            ) : (
              filteredUsers.map((u) => (
                <tr key={u.id}>
                  <td>
                    <strong>{u.name}</strong>
                  </td>
                  <td>
                    <code>{u.email}</code>
                  </td>
                  <td>
                    <span
                      style={{
                        padding: '0.2rem 0.5rem',
                        borderRadius: '4px',
                        background: '#f1f5f9',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                      }}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td>{u.department || 'General Staff'}</td>
                  <td>
                    <StatusBadge status={u.status} />
                  </td>
                  <td className="text-right">
                    <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => openEditModal(u)}
                        title="Edit User"
                      >
                        <Edit2 size={13} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${u.status === 'active' ? 'btn-secondary' : 'btn-success'}`}
                        onClick={() => setConfirmToggle(u)}
                        title={u.status === 'active' ? 'Deactivate User' : 'Activate User'}
                      >
                        {u.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit User Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingUser ? `Edit User: ${editingUser.name}` : 'Create New User Account'}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" form="user-form" className="btn btn-primary">
              {editingUser ? 'Save Changes' : 'Create User'}
            </button>
          </>
        }
      >
        <form id="user-form" onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label">
              Full Name <span className="required-star">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Elena Rostova"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">
                Email / Username <span className="required-star">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. labassistant@nawi.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value, username: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Password <span className="required-star">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="Account password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">
                Assigned Role <span className="required-star">*</span>
              </label>
              <select
                className="form-control"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              >
                <option value="admin">Admin</option>
                <option value="manufacturer">Manufacturer</option>
                <option value="labassistant">Lab Assistant</option>
                <option value="inspector">Inspector</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Department / Lab Facility</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Metrology Testing Lab 4"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Confirmation Dialog for Toggle Status */}
      {confirmToggle && (
        <ConfirmDialog
          isOpen={!!confirmToggle}
          onClose={() => setConfirmToggle(null)}
          onConfirm={() => handleToggleStatus(confirmToggle)}
          title={confirmToggle.status === 'active' ? 'Deactivate Account' : 'Activate Account'}
          message={`Are you sure you want to ${
            confirmToggle.status === 'active' ? 'deactivate' : 'reactivate'
          } the user account for "${confirmToggle.name}"?`}
          type={confirmToggle.status === 'active' ? 'warning' : 'success'}
          confirmText={confirmToggle.status === 'active' ? 'Yes, Deactivate' : 'Yes, Activate'}
        />
      )}
    </div>
  );
}
