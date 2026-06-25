import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { API_BASE_URL } from '../api/config';
import './EmailDetail.css';

function EmailDetail() {
  const { emailId } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [email, setEmail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEmailDetail();
  }, [emailId]);

  const fetchEmailDetail = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_BASE_URL}/api/email/messages/${emailId}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setEmail(response.data);
      
      // Mark as read if not already read
      if (!response.data.isRead) {
        await axios.put(
          `${API_BASE_URL}/api/email/messages/${emailId}/read?isRead=true`,
          {},
          { headers: { 'Authorization': `Bearer ${token}` } }
        );
      }
    } catch (err) {
      console.error('Failed to fetch email detail:', err);
      setError('Failed to load email details');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getSourceIcon = (email) => {
    if (email.senderEmail.toLowerCase().includes('linkedin')) return '💼';
    if (email.senderEmail.toLowerCase().includes('naukri')) return '🔍';
    if (email.senderEmail.toLowerCase().includes('indeed')) return '📋';
    if (email.senderEmail.toLowerCase().includes('glassdoor')) return '🏢';
    return '📧';
  };

  const getSourceColor = (email) => {
    if (email.senderEmail.toLowerCase().includes('linkedin')) return '#0077b5';
    if (email.senderEmail.toLowerCase().includes('naukri')) return '#4a90e2';
    if (email.senderEmail.toLowerCase().includes('indeed')) return '#2557a7';
    if (email.senderEmail.toLowerCase().includes('glassdoor')) return '#0caa41';
    return '#6c757d';
  };

  if (loading) {
    return (
      <div className="email-detail-page">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading email...</p>
        </div>
      </div>
    );
  }

  if (error || !email) {
    return (
      <div className="email-detail-page">
        <div className="error-container">
          <h2>Email Not Found</h2>
          <p>{error || 'The requested email could not be found.'}</p>
          <button onClick={() => navigate('/email-inbox')} className="btn-back">
            ← Back to Inbox
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="email-detail-page">
      {/* Header */}
      <div className="email-detail-header">
        <button onClick={() => navigate('/email-inbox')} className="btn-back">
          ← Back to Inbox
        </button>
        <div className="email-actions">
          <button className="btn-reply" onClick={() => window.open(`mailto:${email.senderEmail}`, '_blank')}>
            Reply
          </button>
          <button className="btn-forward" onClick={() => window.open(`mailto:?subject=Fwd: ${email.subject}&body=${encodeURIComponent(email.bodyText || '')}`, '_blank')}>
            Forward
          </button>
        </div>
      </div>

      {/* Email Content */}
      <div className="email-content-container">
        <div className="email-header-info">
          <div className="email-source-badge" style={{ backgroundColor: getSourceColor(email) + '20', color: getSourceColor(email) }}>
            <span className="source-icon">{getSourceIcon(email)}</span>
            <span className="source-text">
              {email.senderEmail.toLowerCase().includes('linkedin') ? 'LinkedIn' :
               email.senderEmail.toLowerCase().includes('naukri') ? 'Naukri' :
               email.senderEmail.toLowerCase().includes('indeed') ? 'Indeed' :
               email.senderEmail.toLowerCase().includes('glassdoor') ? 'Glassdoor' : 'Email'}
            </span>
          </div>
          
          <h1 className="email-subject">{email.subject}</h1>
          
          <div className="email-meta">
            <div className="sender-info">
              <div className="sender-avatar" style={{ backgroundColor: getSourceColor(email) }}>
                {(email.senderName || email.senderEmail)[0].toUpperCase()}
              </div>
              <div className="sender-details">
                <div className="sender-name">{email.senderName || email.senderEmail}</div>
                <div className="sender-email">{email.senderEmail}</div>
              </div>
            </div>
            
            <div className="email-date">
              <span className="date-icon">📅</span>
              <span className="date-text">{formatDate(email.receivedDate)}</span>
            </div>
          </div>
        </div>

        <div className="email-body">
          {email.bodyHtml ? (
            <div 
              className="email-html-content"
              dangerouslySetInnerHTML={{ __html: email.bodyHtml }}
            />
          ) : (
            <div className="email-text-content">
              <pre>{email.bodyText}</pre>
            </div>
          )}
        </div>

        {/* Attachments (if any) */}
        {email.hasAttachments && (
          <div className="email-attachments">
            <h3>📎 Attachments</h3>
            <p>This email contains attachments. Please check the original email to download them.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default EmailDetail;