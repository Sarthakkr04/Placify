import React, { useState, useEffect } from 'react'
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { API_BASE_URL } from '../api/config'
import './Layout.css'

function Layout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false) // Start closed on mobile
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768)
  
  const isAdmin = user?.roles?.some(role => role === 'ROLE_ADMIN')
  
  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768
      setIsMobile(mobile)
      if (!mobile) {
        setSidebarOpen(true) // Always open on desktop
      } else {
        setSidebarOpen(false) // Closed by default on mobile
      }
    }
    
    window.addEventListener('resize', handleResize)
    handleResize() // Call once on mount
    
    return () => window.removeEventListener('resize', handleResize)
  }, [])
  
  // Close sidebar when route changes on mobile
  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false)
    }
  }, [location.pathname, isMobile])
  
  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen)
  }

  const closeSidebar = () => {
    if (isMobile) {
      setSidebarOpen(false)
    }
  }
  
  return (
    <div className="layout">
      {isMobile && (
        <button className="mobile-menu-btn" onClick={toggleSidebar}>
          ☰
        </button>
      )}

      {/* Mobile overlay */}
      {isMobile && sidebarOpen && (
        <div 
          className="mobile-overlay" 
          onClick={closeSidebar}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            zIndex: 999
          }}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        {isMobile && (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '20px',
            paddingBottom: '16px',
            borderBottom: '1px solid #e5e5e7'
          }}>
            <div className="logo">
              <div className="logo-icon">P</div>
              <span>Placify</span>
            </div>
            <button 
              onClick={closeSidebar}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '24px',
                cursor: 'pointer',
                padding: '4px',
                color: '#666'
              }}
            >
              ×
            </button>
          </div>
        )}
        
        {!isMobile && (
          <div className="logo">
            <div className="logo-icon">P</div>
            <span>Placify</span>
          </div>
        )}
        
        <nav className="nav">
          <Link to="/" className={location.pathname === '/' ? 'active' : ''} onClick={closeSidebar}>
            <span className="icon">📊</span> Dashboard
          </Link>
          <Link to="/resume" className={location.pathname === '/resume' ? 'active' : ''} onClick={closeSidebar}>
            <span className="icon">📄</span> Resume Optimizer
          </Link>
          <Link to="/company" className={location.pathname === '/company' ? 'active' : ''} onClick={closeSidebar}>
            <span className="icon">🏢</span> Company Insights
          </Link>
          <Link to="/salary" className={location.pathname === '/salary' ? 'active' : ''} onClick={closeSidebar}>
            <span className="icon">💰</span> Salary Analyzer
          </Link>
          <Link to="/interview" className={location.pathname === '/interview' ? 'active' : ''} onClick={closeSidebar}>
            <span className="icon">🎓</span> Interview Prep
          </Link>
          <Link to="/chatbot" className={location.pathname === '/chatbot' ? 'active' : ''} onClick={closeSidebar}>
            <span className="icon">💬</span> AI Chatbot
          </Link>
          <Link to="/email-inbox" className={location.pathname === '/email-inbox' ? 'active' : ''} onClick={closeSidebar}>
            <span className="icon">📬</span> Email Inbox
          </Link>
          {isAdmin && (
            <>
              <Link to="/admin" className={location.pathname === '/admin' ? 'active' : ''} onClick={closeSidebar}>
                <span className="icon">⚙️</span> Admin Panel
              </Link>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <button onClick={handleLogout} className="logout-btn">
            <span className="icon">🚪</span> Logout
          </button>
        </div>
      </aside>
      
      <main className="main-content">
        <header className="header">
          {!isMobile && (
            <input type="text" placeholder="Search roles, companies, or insights..." className="search-bar" />
          )}
          <div className="user-info">
            <span className="notification">🔔</span>
            <Link to="/profile" className="user-profile-link">
              <div className="user">
                {user?.profilePicture ? (
                  <img 
                    src={`${API_BASE_URL}/api/users/profile-picture/${user.id}?t=${Date.now()}`}
                    alt="Profile"
                    className="header-profile-pic"
                  />
                ) : (
                  <div className="header-profile-initials">
                    {user?.fullName?.split(' ').map(n => n[0]).join('').toUpperCase() || user?.username?.[0]?.toUpperCase() || 'U'}
                  </div>
                )}
                {!isMobile && (
                  <div className="user-text">
                    <span>{user?.username || 'User'}</span>
                    <small>{user?.roles?.[0]?.replace('ROLE_', '') || 'Guest'}</small>
                  </div>
                )}
              </div>
            </Link>
          </div>
        </header>
        
        <div className="content">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default Layout
