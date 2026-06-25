import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { API_BASE_URL } from '../api/config';
import './EmailSourcesManagement.css';

function EmailSourcesManagement() {
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSource, setEditingSource] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    domain: '',
    emailPattern: '',
    icon: '📧',
    color: '#6B7280',
    isActive: true
  });
  const [message, setMessage] = useState('');
  
  const { token } = useAuth();
  
  useEffect(() => {
    fetchSources();
  }, []);
  
  const fetchSources = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/email-sources`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setSources(response.data);
    } catch (err) {
      console.error('Failed to fetch sources:', err);
      setMessage({ type: 'error', text: 'Failed to load email sources' });
    } finally {
      setLoading(false);
    }
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingSource) {
        await axios.put(
          `${API_BASE_URL}/api/email-sources/${editingSource.id}`,
          formData,
          { headers: { 'Authorization': `Bearer ${token}` } }
        );
        setMessage({ type: 'success', text: 'Email source updated successfully' });
      } else {
        await axios.post(
          `${API_BASE_URL}/api/email-sources`,
          formData,
          { headers: { 'Authorization': `Bearer ${token}` } }
        );
        setMessage({ type: 'success', text: 'Email source created successfully' });
      }
      
      setTimeout(() => setMessage(''), 3000);
      setShowModal(false);
      setEditingSource(null);
      setFormData({
        name: '',
        domain: '',
        emailPattern: '',
        icon: '📧',
        color: '#6B7280',
        isActive: true
      });
      fetchSources();
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to save email source' });
      setTimeout(() => setMessage(''), 3000);
    }
  };
  
  const handleEdit = (source) => {
    setEditingSource(source);
    setFormData({
      name: source.name,
      domain: source.domain,
      emailPattern: source.emailPattern,
      icon: source.icon,
      color: source.color,
      isActive: source.isActive
    });
    setShowModal(true);
  };
  
  const handleToggle = async (id) => {
    try {
      await axios.patch(
        `${API_BASE_URL}/api/email-sources/${id}/toggle`,
        {},
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setMessage({ type: 'success', text: 'Status updated successfully' });
      setTimeout(() => setMessage(''), 3000);
      fetchSources();
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to update status' });
      setTimeout(() => setMessage(''), 3000);
    }
  };
  
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this email source?')) return;
    
    try {
      await axios.delete(
        `${API_BASE_URL}/api/email-sources/${id}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setMessage({ type: 'success', text: 'Email source deleted successfully' });
      setTimeout(() => setMessage(''), 3000);
      fetchSources();
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to delete email source' });
      setTimeout(() => setMessage(''), 3000);
    }
  };
  
  const iconOptions = ['💼', '📧', '📨', '📬', '📊', '🎯', '🏢', '💻', '🌐', '📱'];
  
  return (
    <div className="email-sources-management">
      <div className="page-header">
        <div>
          <h1>📬 Email Sources Management</h1>
          <p>Manage allowed email sources for filtering</p>
        </div>
        <button className="btn-add" onClick={() => { setShowModal(true); setEditingSource(null); }}>
          ➕ Add Source
        </button>
      </div>
      
      {message && (
        <div className={`message-banner ${message.type}`}>
          {message.text}
        </div>
      )}
      
      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div className="sources-grid">
          {sources.map(source => (
            <div key={source.id} className="source-card">
              <div className="source-header">
                <div className="source-icon" style={{ backgroundColor: source.color }}>
                  {source.icon}
                </div>
                <div className="source-info">
                  <h3>{source.name}</h3>
                  <p>{source.domain}</p>
                </div>
                <div className={`status-badge ${source.isActive ? 'active' : 'inactive'}`}>
                  {source.isActive ? 'Active' : 'Inactive'}
                </div>
              </div>
              <div className="source-details">
                <div className="detail-item">
                  <span className="label">Email Pattern:</span>
                  <span className="value">{source.emailPattern}</span>
                </div>
              </div>
              <div className="source-actions">
                <button className="btn-edit" onClick={() => handleEdit(source)}>
                  ✏️ Edit
                </button>
                <button className="btn-toggle" onClick={() => handleToggle(source.id)}>
                  {source.isActive ? '⏸️ Disable' : '▶️ Enable'}
                </button>
                <button className="btn-delete" onClick={() => handleDelete(source.id)}>
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingSource ? 'Edit Email Source' : 'Add Email Source'}</h2>
              <button className="btn-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., LinkedIn"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Domain *</label>
                <input
                  type="text"
                  value={formData.domain}
                  onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                  placeholder="e.g., linkedin.com"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Email Pattern *</label>
                <input
                  type="text"
                  value={formData.emailPattern}
                  onChange={(e) => setFormData({ ...formData, emailPattern: e.target.value })}
                  placeholder="e.g., @linkedin.com"
                  required
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Icon</label>
                  <div className="icon-selector">
                    {iconOptions.map(icon => (
                      <button
                        key={icon}
                        type="button"
                        className={`icon-option ${formData.icon === icon ? 'selected' : ''}`}
                        onClick={() => setFormData({ ...formData, icon })}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="form-group">
                  <label>Color</label>
                  <input
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="color-picker"
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  />
                  <span>Active</span>
                </label>
              </div>
              
              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  {editingSource ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmailSourcesManagement;
