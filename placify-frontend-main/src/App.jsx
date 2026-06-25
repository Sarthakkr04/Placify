import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Signup from './pages/Signup'
import VerifyEmail from './pages/VerifyEmail'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Dashboard from './pages/Dashboard'
import ResumeOptimizer from './pages/ResumeOptimizer'
import CompanyInsights from './pages/CompanyInsights'
import SalaryAnalyzer from './pages/SalaryAnalyzer'
import InterviewPrep from './pages/InterviewPrep'
import AIChatbot from './pages/AIChatbot'
import AdminPanel from './pages/AdminPanel'
import EmailInbox from './pages/EmailInbox'
import Profile from './pages/Profile'
import EmailDetail from './pages/EmailDetail'

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  
  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>
  }
  
  return user ? children : <Navigate to="/login" />
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth()
  
  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>
  }
  
  const isAdmin = user?.roles?.some(role => role === 'ROLE_ADMIN')
  return isAdmin ? children : <Navigate to="/" />
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  
  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>
  }
  
  return user ? <Navigate to="/" /> : children
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
          <Route path="/reset-password" element={<ResetPassword />} />
          
          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="profile" element={<Profile />} />
            <Route path="resume" element={<ResumeOptimizer />} />
            <Route path="company" element={<CompanyInsights />} />
            <Route path="salary" element={<SalaryAnalyzer />} />
            <Route path="interview" element={<InterviewPrep />} />
            <Route path="chatbot" element={<AIChatbot />} />
            <Route path="email-inbox" element={<EmailInbox />} />
            <Route path="email/:emailId" element={<EmailDetail />} />
            <Route path="admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
