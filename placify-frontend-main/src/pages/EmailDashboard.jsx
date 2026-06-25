import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../api/config';
import './EmailDashboard.css';

function EmailDashboard() {
  const [activeTab, setActiveTab] = useState('data-entry');
  const [searchParams] = useSearchParams();
  
  // Data Entry State
  const [entries, setEntries] = useState([]);
  const [entriesLoading, setEntriesLoading] = useState(true);
  const [entriesError, setEntriesError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 20;
  
  // Email Inbox State
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [emails, setEmails] = useState([]);
  const [emailsLoading, setEmailsLoading] = useState(false);
  const [emailPage, setEmailPage] = useState(0);
  const [emailTotalPages, setEmailTotalPages] = useState(0);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [syncMessage, setSyncMessage] = useState('');
  
  const { token, user } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    // Check for OAuth callback success/error
    const success = searchParams.get('success');
    const error = searchParams.get('error');
    const provider = searchParams.get('provider');
    
    if (success === 'true') {
      setSyncMessage(`✅ ${provider} account connected successfully!`);
      setTimeout(() => setSyncMessage(''), 5000);
      fetchAccounts();
    } else if (error) {
      setSyncMessage(`❌ Error: ${error}`);
      setTimeout(() => setSyncMessage(''), 5000);
    }
  }, [searchParams]);
  
  useEffect(() => {
    if (activeTab === 'data-entry') {
      fetchEmailEntries();
    } else if (activeTab === 'inbox') {
      fetchAccounts();
    }
  }, [activeTab, page]);
  
  useEffect(() => {
    if (selectedAccount) {
      fetchEmails();
    }
  }, [selectedAccount, emailPage]);
  
  // Data Entry Functions
  const fetchEmailEntries = async () => {
    setEntriesLoading(true);
    setEntriesError(null);
    
    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/email-entries?page=${page}&size=${pageSize}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      
      setEntries(response.data.content);
      setTotalPages(response.data.totalPages);
      setTotalElements(response.data.totalElements);
      setEntriesError(null); // Clear any previous errors
    } catch (err) {
      if (err.response && err.response.status === 401) {
        navigate('/login');
      } else {
        console.error('Error loading email entries:', err);
        setEntriesError('Unable to load email entries. Please check your connection and try again.');
      }
    } finally {
      setEntriesLoading(false);
    }
  };
  
  // Email Inbox Functions
  const fetchAccounts = async () => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/email/oauth/accounts`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setAccounts(response.data);
      if (response.data.length > 0 && !selectedAccount) {
        setSelectedAccount(response.data[0]);
      }
    } catch (err) {
      console.error('Failed to fetch accounts:', err);
    }
  };
  
  const fetchEmails = async () => {
    if (!selectedAccount) return;
    
    setEmailsLoading(true);
    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/email/messages?accountId=${selectedAccount.id}&page=${emailPage}&size=20`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setEmails(response.data.messages);
      setEmailTotalPages(response.data.totalPages);
    } catch (err) {
      console.error('Failed to fetch emails:', err);
    } finally {
      setEmailsLoading(false);
    }
  };
  
  const handleConnectEmail = async (provider) => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/email/oauth/url?provider=${provider}&userId=${user.id}`
      );
      window.location.href = response.data.authUrl;
    } catch (err) {
      setSyncMessage('❌ Failed to generate OAuth URL');
      setTimeout(() => setSyncMessage(''), 3000);
    }
  };
  
  const handleDisconnect = async (accountId) => {
    if (!window.confirm('Are you sure you want to disconnect this account?')) return;
    
    try {
      await axios.delete(
        `${API_BASE_URL}/api/email/oauth/accounts/${accountId}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setSyncMessage('✅ Account disconnected successfully');
      setTimeout(() => setSyncMessage(''), 3000);
      fetchAccounts();
      setSelectedAccount(null);
      setEmails([]);
    } catch (err) {
      setSyncMessage('❌ Failed to disconnect account');
      setTimeout(() => setSyncMessage(''), 3000);
    }
  };
  
  const handleSync = async () => {
    if (!selectedAccount) return;
    
    setSyncMessage('🔄 Syncing emails...');
    try {
      await axios.post(
        `${API_BASE_URL}/api/email/messages/sync/${selectedAccount.id}`,
        {},
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setSyncMessage('✅ Emails synced successfully!');
      setTimeout(() => setSyncMessage(''), 3000);
      fetchEmails();
    } catch (err) {
      setSyncMessage('❌ Failed to sync emails');
      setTimeout(() => setSyncMessage(''), 3000);
    }
  };
  
  const handleEmailClick = async (email) => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/email/messages/${email.id}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setSelectedEmail(response.data);
      
      // Mark as read
      if (!email.isRead) {
        await axios.put(
          `${API_BASE_URL}/api/email/messages/${email.id}/read?isRead=true`,
          {},
          { headers: { 'Authorization': `Bearer ${token}` } }
        );
        fetchEmails();
      }
    } catch (err) {
      console.error('Failed to fetch email detail:', err);
    }
  };
  
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };
  
  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  return (
    <div className="email-dashboard">
      <div className="dashboard-header">
        <h2>📧 Email Dashboard</h2>
        <div className="tab-buttons">
          <button
            className={`tab-button ${activeTab === 'data-entry' ? 'active' : ''}`}
            onClick={() => setActiveTab('data-entry')}
          >
            📊 Data Entry
          </button>
          <button
            className={`tab-button ${activeTab === 'inbox' ? 'active' : ''}`}
            onClick={() => setActiveTab('inbox')}
          >
            📬 Email Inbox
          </button>
        </div>
      </div>
      
      {syncMessage && (
        <div className="sync-message">{syncMessage}</div>
      )}
      
      {/* Data Entry Tab */}
      {activeTab === 'data-entry' && (
        <div className="data-entry-section">
          {entriesLoading ? (
            <div className="loading-spinner">Loading...</div>
          ) : entriesError ? (
            <div className="error-message">{entriesError}</div>
          ) : entries.length === 0 ? (
            <div className="empty-state">
              <h3>📭 No Email Entries Yet</h3>
              <p>Email entries will appear here when emails are parsed and processed.</p>
              <p>Try the <strong>Email Inbox</strong> tab to connect your Gmail account and view your emails!</p>
            </div>
          ) : (
            <>
              <div className="table-container">
                <table className="entries-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Amount</th>
                      <th>Department</th>
                      <th>Received At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((entry) => (
                      <tr key={entry.id}>
                        <td>{entry.name}</td>
                        <td>{formatCurrency(entry.amount)}</td>
                        <td>{entry.department}</td>
                        <td>{formatTimestamp(entry.receivedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <div className="pagination-controls">
                <button 
                  onClick={() => setPage(page - 1)} 
                  disabled={page === 0}
                  className="pagination-button"
                >
                  Previous
                </button>
                <span className="pagination-info">
                  Page {page + 1} of {totalPages} ({totalElements} total entries)
                </span>
                <button 
                  onClick={() => setPage(page + 1)} 
                  disabled={page >= totalPages - 1}
                  className="pagination-button"
                >
                  Next
                </button>
              </div>
            </>
          )}
        </div>
      )}
      
      {/* Email Inbox Tab */}
      {activeTab === 'inbox' && (
        <div className="inbox-section">
          <div className="inbox-header">
            <div className="accounts-section">
              <h3>Connected Accounts</h3>
              <button 
                className="connect-button"
                onClick={() => setShowConnectModal(true)}
              >
                ➕ Connect Email
              </button>
            </div>
            
            {accounts.length > 0 && (
              <div className="accounts-list">
                {accounts.map(account => (
                  <div 
                    key={account.id}
                    className={`account-card ${selectedAccount?.id === account.id ? 'selected' : ''}`}
                    onClick={() => setSelectedAccount(account)}
                  >
                    <div className="account-info">
                      <span className="account-provider">{account.provider}</span>
                      <span className="account-email">{account.emailAddress}</span>
                      {account.lastSyncAt && (
                        <span className="account-sync">
                          Last sync: {formatTimestamp(account.lastSyncAt)}
                        </span>
                      )}
                    </div>
                    <div className="account-actions">
                      <button 
                        className="sync-btn"
                        onClick={(e) => { e.stopPropagation(); handleSync(); }}
                      >
                        🔄
                      </button>
                      <button 
                        className="disconnect-btn"
                        onClick={(e) => { e.stopPropagation(); handleDisconnect(account.id); }}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {selectedAccount && (
            <div className="emails-section">
              <h3>Emails from {selectedAccount.emailAddress}</h3>
              {emailsLoading ? (
                <div className="loading-spinner">Loading emails...</div>
              ) : emails.length === 0 ? (
                <div className="empty-state">
                  <p>No emails found. Click sync to fetch emails.</p>
                </div>
              ) : (
                <>
                  <div className="emails-list">
                    {emails.map(email => (
                      <div 
                        key={email.id}
                        className={`email-item ${!email.isRead ? 'unread' : ''}`}
                        onClick={() => handleEmailClick(email)}
                      >
                        <div className="email-sender">
                          {email.senderName || email.senderEmail}
                        </div>
                        <div className="email-subject">{email.subject}</div>
                        <div className="email-preview">{email.preview}</div>
                        <div className="email-date">
                          {formatTimestamp(email.receivedDate)}
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="pagination-controls">
                    <button 
                      onClick={() => setEmailPage(emailPage - 1)} 
                      disabled={emailPage === 0}
                      className="pagination-button"
                    >
                      Previous
                    </button>
                    <span className="pagination-info">
                      Page {emailPage + 1} of {emailTotalPages}
                    </span>
                    <button 
                      onClick={() => setEmailPage(emailPage + 1)} 
                      disabled={emailPage >= emailTotalPages - 1}
                      className="pagination-button"
                    >
                      Next
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
          
          {accounts.length === 0 && (
            <div className="empty-state">
              <h3>No email accounts connected</h3>
              <p>Connect your Gmail or Outlook account to view your emails here</p>
              <button 
                className="connect-button-large"
                onClick={() => setShowConnectModal(true)}
              >
                Connect Email Account
              </button>
            </div>
          )}
        </div>
      )}
      
      {/* Connect Email Modal */}
      {showConnectModal && (
        <div className="modal-overlay" onClick={() => setShowConnectModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Connect Email Account</h3>
            <p>Choose your email provider:</p>
            <div className="provider-buttons">
              <button 
                className="provider-button gmail"
                onClick={() => handleConnectEmail('GMAIL')}
              >
                <span className="provider-icon">📧</span>
                <span>Gmail</span>
              </button>
              <button 
                className="provider-button outlook"
                onClick={() => handleConnectEmail('OUTLOOK')}
              >
                <span className="provider-icon">📨</span>
                <span>Outlook</span>
              </button>
            </div>
            <button 
              className="close-button"
              onClick={() => setShowConnectModal(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      
      {/* Email Detail Modal */}
      {selectedEmail && (
        <div className="modal-overlay" onClick={() => setSelectedEmail(null)}>
          <div className="modal-content email-detail" onClick={(e) => e.stopPropagation()}>
            <div className="email-detail-header">
              <h3>{selectedEmail.subject}</h3>
              <button 
                className="close-button"
                onClick={() => setSelectedEmail(null)}
              >
                ✕
              </button>
            </div>
            <div className="email-detail-meta">
              <div><strong>From:</strong> {selectedEmail.senderName || selectedEmail.senderEmail}</div>
              <div><strong>Date:</strong> {formatTimestamp(selectedEmail.receivedDate)}</div>
            </div>
            <div className="email-detail-body">
              {selectedEmail.bodyHtml ? (
                <div dangerouslySetInnerHTML={{ __html: selectedEmail.bodyHtml }} />
              ) : (
                <pre>{selectedEmail.bodyText}</pre>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmailDashboard;
