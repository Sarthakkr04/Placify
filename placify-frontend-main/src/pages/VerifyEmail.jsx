import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../api/config';
import './Auth.css';

function VerifyEmail() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || '';
  
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [resending, setResending] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (otp.length !== 6) {
      setError('Please enter a 6-digit OTP');
      return;
    }

    setLoading(true);

    try {
      await axios.post(`${API_BASE_URL}/api/auth/verify-email`, {
        email,
        otp
      });
      
      setMessage('Email verified successfully! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setMessage('');
    setResending(true);

    try {
      await axios.post(`${API_BASE_URL}/api/auth/resend-verification`, {
        email
      });
      
      setMessage('Verification code sent! Please check your email.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend code');
    } finally {
      setResending(false);
    }
  };

  if (!email) {
    navigate('/signup');
    return null;
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>📧</h1>
          <h2>Verify Your Email</h2>
          <p>We've sent a 6-digit code to</p>
          <p style={{ fontWeight: 'bold', color: '#667eea' }}>{email}</p>
        </div>

        {error && <div className="error-message">{error}</div>}
        {message && <div className="success-message">{message}</div>}

        <form onSubmit={handleVerify} className="auth-form">
          <div className="form-group">
            <label htmlFor="otp">Verification Code</label>
            <input
              id="otp"
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Enter 6-digit code"
              required
              maxLength={6}
              autoFocus
              style={{ 
                fontSize: '24px', 
                letterSpacing: '8px', 
                textAlign: 'center',
                fontWeight: 'bold'
              }}
            />
            <p className="info-text">
              ⏱️ Code expires in 15 minutes • 🔢 3 attempts maximum
            </p>
          </div>

          <button 
            type="submit" 
            className="auth-button" 
            disabled={loading || otp.length !== 6}
          >
            {loading ? 'Verifying...' : '✅ Verify Email'}
          </button>
        </form>

        <div className="auth-switch">
          <button 
            onClick={handleResend}
            disabled={resending}
            style={{
              background: 'none',
              border: 'none',
              color: '#667eea',
              cursor: 'pointer',
              textDecoration: 'underline',
              fontSize: '14px'
            }}
          >
            {resending ? 'Sending...' : '📨 Resend Code'}
          </button>
        </div>

        <div className="auth-switch" style={{ marginTop: '20px' }}>
          <span>Already verified? </span>
          <button
            onClick={() => navigate('/login')}
            style={{
              background: 'none',
              border: 'none',
              color: '#667eea',
              cursor: 'pointer',
              textDecoration: 'underline',
              fontWeight: 'bold'
            }}
          >
            Login here
          </button>
        </div>
      </div>
    </div>
  );
}

export default VerifyEmail;
