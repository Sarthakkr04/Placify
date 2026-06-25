import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { API_BASE_URL } from '../api/config';
import './Profile.css';

function Profile() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    username: ''
  });
  
  const [profilePic, setProfilePic] = useState(null);
  const [profilePicPreview, setProfilePicPreview] = useState(null);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_BASE_URL}/api/users/profile`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        const userData = response.data;
        setFormData({
          fullName: userData.fullName || '',
          email: userData.email || '',
          phone: userData.phone || '',
          username: userData.username || ''
        });
        
        // Set profile pic if exists
        if (userData.profilePicture) {
          setProfilePicPreview(`${API_BASE_URL}/api/users/profile-picture/${userData.id}?t=${Date.now()}`);
        }
      } catch (err) {
        console.error('Failed to fetch profile:', err);
      }
    };
    
    fetchUserProfile();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleProfilePicChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError('Profile picture must be less than 5MB');
        return;
      }
      
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }
      
      setProfilePic(file);
      setProfilePicPreview(URL.createObjectURL(file));
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      
      // Upload profile picture first if selected
      if (profilePic) {
        const formDataPic = new FormData();
        formDataPic.append('file', profilePic);
        
        await axios.post(
          `${API_BASE_URL}/api/users/profile-picture`,
          formDataPic,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'multipart/form-data'
            }
          }
        );
      }

      // Update profile data
      const response = await axios.put(
        `${API_BASE_URL}/api/users/profile`,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      setMessage('Profile updated successfully!');
      setIsEditing(false);
      setProfilePic(null);
      
      // Update user context
      if (updateUser) {
        updateUser(response.data);
      }
      
      // Reload profile picture with cache buster
      if (response.data.profilePicture) {
        setProfilePicPreview(`${API_BASE_URL}/api/users/profile-picture/${response.data.id}?t=${Date.now()}`);
      }
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    setIsEditing(false);
    setProfilePic(null);
    setError('');
    setMessage('');
    
    // Reload profile data from server
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/api/users/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const userData = response.data;
      setFormData({
        fullName: userData.fullName || '',
        email: userData.email || '',
        phone: userData.phone || '',
        username: userData.username || ''
      });
      
      // Reset profile pic preview
      if (userData.profilePicture) {
        setProfilePicPreview(`${API_BASE_URL}/api/users/profile-picture/${userData.id}?t=${Date.now()}`);
      } else {
        setProfilePicPreview(null);
      }
    } catch (err) {
      console.error('Failed to reload profile:', err);
    }
  };

  const getInitials = () => {
    if (formData.fullName) {
      return formData.fullName
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    return formData.username?.slice(0, 2).toUpperCase() || 'U';
  };

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h1>👤 My Profile</h1>
        <p>Manage your account settings and profile information</p>
      </div>

      <div className="profile-content">
        <div className="profile-card">
          {/* Profile Picture Section */}
          <div className="profile-pic-section">
            <div className="profile-pic-wrapper">
              {profilePicPreview ? (
                <img src={profilePicPreview} alt="Profile" className="profile-pic" />
              ) : (
                <div className="profile-pic-placeholder">
                  {getInitials()}
                </div>
              )}
              {isEditing && (
                <label className="profile-pic-upload">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProfilePicChange}
                    style={{ display: 'none' }}
                  />
                  <span className="upload-icon">📷</span>
                </label>
              )}
            </div>
            <div className="profile-pic-info">
              <h3>{formData.fullName || formData.username}</h3>
              <p className="user-role">
                {user?.roles?.includes('ROLE_ADMIN') ? '👑 Admin' : '👤 User'}
              </p>
            </div>
          </div>

          {/* Messages */}
          {error && <div className="error-message">{error}</div>}
          {message && <div className="success-message">{message}</div>}

          {/* Profile Form */}
          <form onSubmit={handleSubmit} className="profile-form">
            <div className="form-section">
              <h3>Personal Information</h3>
              
              <div className="form-group">
                <label htmlFor="fullName">Full Name</label>
                <input
                  id="fullName"
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  placeholder="Enter your full name"
                />
              </div>

              <div className="form-group">
                <label htmlFor="username">Username</label>
                <input
                  id="username"
                  type="text"
                  name="username"
                  value={formData.username}
                  disabled={true}
                  placeholder="Username (cannot be changed)"
                  className="disabled-input"
                />
                <small>Username cannot be changed</small>
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  placeholder="Enter your email"
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number</label>
                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  placeholder="Enter your phone number"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="form-actions">
              {!isEditing ? (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="btn-edit"
                >
                  ✏️ Edit Profile
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="btn-cancel"
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-save"
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : '💾 Save Changes'}
                  </button>
                </>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Profile;
