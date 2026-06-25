import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../api/config';
import './UserManagement.css';

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    fetchUsers();
    fetchStats();
  }, [currentPage, pageSize]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${API_BASE_URL}/api/admin/users?page=${currentPage}&size=${pageSize}&sortBy=id&sortDir=desc`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      
      setUsers(response.data.users);
      setTotalPages(response.data.totalPages);
      setTotalItems(response.data.totalItems);
      setLoading(false);
    } catch (err) {
      console.error('Failed to load users:', err.response?.data || err.message);
      setError('Failed to load users: ' + (err.response?.data?.message || err.message));
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/api/admin/users/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setStats(response.data);
    } catch (err) {
      console.error('Failed to load stats:', err.response?.data || err.message);
      setStats({
        totalUsers: 0,
        activeUsers: 0,
        inactiveUsers: 0,
        verifiedUsers: 0,
        unverifiedUsers: 0
      });
    }
  };

  const toggleUserStatus = async (userId, currentStatus) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${API_BASE_URL}/api/admin/users/${userId}/toggle-status`,
        {},
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      
      setMessage(`User ${currentStatus ? 'deactivated' : 'activated'} successfully`);
      fetchUsers();
      fetchStats();
      
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError('Failed to update user status');
      setTimeout(() => setError(''), 3000);
    }
  };

  const deleteUser = async (userId, username) => {
    if (!window.confirm(`Are you sure you want to delete user "${username}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(
        `${API_BASE_URL}/api/admin/users/${userId}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      
      setMessage('User deleted successfully');
      fetchUsers();
      fetchStats();
      
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError('Failed to delete user');
      setTimeout(() => setError(''), 3000);
    }
  };

  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.fullName && user.fullName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handlePageSizeChange = (e) => {
    setPageSize(parseInt(e.target.value));
    setCurrentPage(0);
  };

  if (loading && users.length === 0) {
    return (
      <div className="user-management-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="user-management-container">
      <div className="page-header">
        <div className="header-content">
          <div className="header-text">
            <h1>👥 User Management</h1>
            <p>Manage user accounts, permissions, and access control</p>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="stats-grid">
          <div className="stat-card total">
            <div className="stat-icon">👥</div>
            <div className="stat-details">
              <h3>{stats.totalUsers}</h3>
              <p>Total Users</p>
            </div>
          </div>
          <div className="stat-card active">
            <div className="stat-icon">✅</div>
            <div className="stat-details">
              <h3>{stats.activeUsers}</h3>
              <p>Active Users</p>
            </div>
          </div>
          <div className="stat-card inactive">
            <div className="stat-icon">🔒</div>
            <div className="stat-details">
              <h3>{stats.inactiveUsers}</h3>
              <p>Inactive Users</p>
            </div>
          </div>
          <div className="stat-card verified">
            <div className="stat-icon">✉️</div>
            <div className="stat-details">
              <h3>{stats.verifiedUsers}</h3>
              <p>Verified Emails</p>
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      {message && (
        <div className="alert alert-success">
          <span className="alert-icon">✓</span>
          {message}
        </div>
      )}
      {error && (
        <div className="alert alert-error">
          <span className="alert-icon">✕</span>
          {error}
        </div>
      )}

      {/* Search and Controls */}
      <div className="controls-section">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search by username, email, or name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="page-size-selector">
          <label>Show:</label>
          <select value={pageSize} onChange={handlePageSizeChange}>
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="50">50</option>
          </select>
          <span>per page</span>
        </div>
      </div>

      {/* Users Table */}
      <div className="table-card">
        <div className="table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="no-data">
                    <div className="empty-state">
                      <span className="empty-icon">📭</span>
                      <p>No users found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredUsers.map(user => (
                  <tr key={user.id}>
                    <td>
                      <div className="user-cell">
                        <div className="user-avatar">
                          {user.fullName?.charAt(0)?.toUpperCase() || user.username?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <div className="user-info">
                          <div className="user-name">{user.fullName || user.username}</div>
                          <div className="user-username">@{user.username}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="contact-cell">
                        <div className="contact-item">
                          <span className="contact-icon">📧</span>
                          {user.email}
                        </div>
                        {user.phone && (
                          <div className="contact-item">
                            <span className="contact-icon">📱</span>
                            {user.phone}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="status-cell">
                        <span className={`badge badge-${user.enabled ? 'success' : 'danger'}`}>
                          {user.enabled ? '● Active' : '● Inactive'}
                        </span>
                        <span className={`badge badge-${user.emailVerified ? 'info' : 'warning'}`}>
                          {user.emailVerified ? '✓ Verified' : '⏳ Pending'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="roles-cell">
                        {user.roles && user.roles.map((role, index) => (
                          <span key={index} className={`role-badge role-${role.toLowerCase().replace('role_', '')}`}>
                            {typeof role === 'string' ? role.replace('ROLE_', '') : role}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div className="date-cell">
                        {new Date(user.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </div>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          onClick={() => toggleUserStatus(user.id, user.enabled)}
                          className={`btn-action ${user.enabled ? 'btn-danger' : 'btn-success'}`}
                          title={user.enabled ? 'Deactivate User' : 'Activate User'}
                        >
                          {user.enabled ? '🔒' : '🔓'}
                        </button>
                        <button
                          onClick={() => deleteUser(user.id, user.username)}
                          className="btn-action btn-delete"
                          title="Delete User"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="pagination-section">
          <div className="pagination-info">
            Showing {currentPage * pageSize + 1} to {Math.min((currentPage + 1) * pageSize, totalItems)} of {totalItems} users
          </div>
          <div className="pagination-controls">
            <button
              onClick={() => handlePageChange(0)}
              disabled={currentPage === 0}
              className="pagination-btn"
            >
              ⟪
            </button>
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 0}
              className="pagination-btn"
            >
              ‹
            </button>
            
            {[...Array(totalPages)].map((_, index) => {
              if (
                index === 0 ||
                index === totalPages - 1 ||
                (index >= currentPage - 1 && index <= currentPage + 1)
              ) {
                return (
                  <button
                    key={index}
                    onClick={() => handlePageChange(index)}
                    className={`pagination-btn ${currentPage === index ? 'active' : ''}`}
                  >
                    {index + 1}
                  </button>
                );
              } else if (index === currentPage - 2 || index === currentPage + 2) {
                return <span key={index} className="pagination-dots">...</span>;
              }
              return null;
            })}
            
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages - 1}
              className="pagination-btn"
            >
              ›
            </button>
            <button
              onClick={() => handlePageChange(totalPages - 1)}
              disabled={currentPage === totalPages - 1}
              className="pagination-btn"
            >
              ⟫
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserManagement;
