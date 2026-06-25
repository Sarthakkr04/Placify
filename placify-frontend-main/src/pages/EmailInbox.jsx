import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../api/config';
import './EmailInbox.css';

function EmailInbox() {
  const [searchParams] = useSearchParams();
  
  // State
  const [accounts, setAccounts] = useState([]);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [message, setMessage] = useState('');
  
  const { token, user } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    // Check for OAuth callback
    const success = searchParams.get('success');
    const error = searchParams.get('error');
    const provider = searchParams.get('provider');
    
    if (success === 'true') {
      setMessage({ type: 'success', text: `${provider} account connected successfully!` });
      setTimeout(() => setMessage(''), 5000);
      fetchAccounts();
    } else if (error) {
      setMessage({ type: 'error', text: `Error: ${error}` });
      setTimeout(() => setMessage(''), 5000);
    }
  }, [searchParams]);
  
  useEffect(() => {
    fetchAccounts();
  }, []);
  
  const fetchAccounts = async () => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/email/oauth/accounts`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setAccounts(response.data);
    } catch (err) {
      console.error('Failed to fetch accounts:', err);
    }
  };
  
  const handleConnectEmail = async (provider) => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/email/oauth/url?provider=${provider}&userId=${user.id}`
      );
      window.location.href = response.data.authUrl;
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to generate OAuth URL' });
      setTimeout(() => setMessage(''), 3000);
    }
  };
  
  const handleDisconnect = async (accountId) => {
    if (!window.confirm('Are you sure you want to disconnect this account?')) return;
    
    try {
      await axios.delete(
        `${API_BASE_URL}/api/email/oauth/accounts/${accountId}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setMessage({ type: 'success', text: 'Account disconnected successfully' });
      setTimeout(() => setMessage(''), 3000);
      fetchAccounts();
    } catch (err) {
      console.error('Error disconnecting account:', err);
      setMessage({ type: 'error', text: 'Failed to disconnect account' });
      setTimeout(() => setMessage(''), 3000);
    }
  };
  
  return (
    <div className="email-inbox">
      {/* Header */}
      <div className="inbox-header">
        <div className="header-left">
          <h1>📬 Connected Email Accounts</h1>
          <p className="subtitle">Manage your email account connections</p>
        </div>
        <div className="header-actions">
          <button className="btn-connect" onClick={() => setShowConnectModal(true)}>
            <span className="icon">➕</span>
            <span className="text">Connect Email</span>
          </button>
        </div>
      </div>
      
      {/* Message Banner */}
      {message && (
        <div className={`message-banner ${message.type}`}>
          {message.text}
        </div>
      )}
      
      {/* Connected Accounts */}
      <div className="accounts-container">
        {accounts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h2>No Email Accounts Connected</h2>
            <p>Connect your email account to get started</p>
            <button className="btn-primary" onClick={() => setShowConnectModal(true)}>
              Connect Email Account
            </button>
          </div>
        ) : (
          <div className="accounts-grid">
            {accounts.map(account => (
              <div key={account.id} className="account-card">
                <div className="account-card-header">
                  <div className="account-icon-large">
                    {account.provider === 'GMAIL' ? '📧' : '📨'}
                  </div>
                  <button
                    className="btn-disconnect-card"
                    onClick={() => handleDisconnect(account.id)}
                    title="Disconnect Account"
                  >
                    ×
                  </button>
                </div>
                <div className="account-card-body">
                  <div className="account-email-large">{account.emailAddress}</div>
                  <div className="account-provider-badge">{account.provider}</div>
                  <div className="account-status">
                    <span className="status-indicator active"></span>
                    <span className="status-text">Connected</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Connect Email Modal */}
      {showConnectModal && (
        <div className="modal-overlay" onClick={() => setShowConnectModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Connect Email Account</h2>
              <button className="btn-close" onClick={() => setShowConnectModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <p>Choose your email provider:</p>
              <div className="provider-buttons">
                <button className="provider-btn gmail" onClick={() => handleConnectEmail('GMAIL')}>
                  <span className="provider-icon">📧</span>
                  <span className="provider-name">Gmail</span>
                </button>
                <button className="provider-btn outlook" onClick={() => handleConnectEmail('OUTLOOK')}>
                  <span className="provider-icon">📨</span>
                  <span className="provider-name">Outlook</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmailInbox;