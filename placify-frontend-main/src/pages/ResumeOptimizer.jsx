import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import './ResumeOptimizer.css'

function ResumeOptimizer() {
  const [targetRole, setTargetRole] = useState('')
  const [jobRoles, setJobRoles] = useState([])
  const [resumeText, setResumeText] = useState('')
  const [pdfFile, setPdfFile] = useState(null)
  const [inputMode, setInputMode] = useState('text') // 'text' or 'pdf'
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [uploadProgress, setUploadProgress] = useState(0)
  const { token } = useAuth()
  
  // Fetch available job roles on component mount
  useEffect(() => {
    fetchJobRoles()
  }, [])
  
  const fetchJobRoles = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/resume/job-roles`)
      setJobRoles(res.data)
    } catch (err) {
      console.error('Failed to fetch job roles:', err)
    }
  }
  
  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file && file.type === 'application/pdf') {
      setPdfFile(file)
      setError('')
    } else {
      setError('Please select a valid PDF file')
      setPdfFile(null)
    }
  }
  
  const handleAnalyze = async () => {
    if (!targetRole) {
      setError('Please enter a target role')
      return
    }

    if (inputMode === 'text' && !resumeText) {
      setError('Please enter resume text')
      return
    }

    if (inputMode === 'pdf' && !pdfFile) {
      setError('Please select a PDF file')
      return
    }

    setLoading(true)
    setError('')
    setUploadProgress(0)
    
    try {
      let res
      
      if (inputMode === 'pdf') {
        // Upload PDF
        const formData = new FormData()
        formData.append('file', pdfFile)
        formData.append('targetRole', targetRole)
        
        res = await axios.post(`${API_BASE_URL}/api/resume/upload-pdf`, formData, {
          headers: { 
            Authorization: `Bearer ${token}`
            // Don't set Content-Type - let axios set it with boundary
          },
          onUploadProgress: (progressEvent) => {
            const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
            setUploadProgress(progress)
          }
        })
      } else {
        // Analyze text
        res = await axios.post(`${API_BASE_URL}/api/resume/analyze`, {
          targetRole,
          resumeText
        }, {
          headers: { Authorization: `Bearer ${token}` }
        })
      }
      
      setResult(res.data)
      setUploadProgress(0)
    } catch (err) {
      console.error('Resume analysis error:', err)
      if (err.response?.status === 403) {
        setError('Authentication failed. Please logout and login again.')
      } else if (err.response?.status === 401) {
        setError('Session expired. Please login again.')
      } else if (err.response?.data?.message) {
        setError(err.response.data.message)
      } else {
        setError('Failed to analyze resume. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div className="resume-optimizer">
      <h1>AI Resume Optimizer</h1>
      <p className="subtitle">Upload PDF or paste your resume text to get detailed ATS analysis with score breakdown.</p>
      
      {error && <div className="error-message">{error}</div>}
      
      <div className="optimizer-layout">
        <div className="input-section">
          <div className="input-group">
            <label>🎯 Target Job Role</label>
            <select 
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="role-select"
            >
              <option value="">Select a job role...</option>
              {jobRoles.map((role, index) => (
                <option key={index} value={role.title}>
                  {role.title}
                </option>
              ))}
            </select>
            {targetRole && (
              <small className="role-description">
                {jobRoles.find(r => r.title === targetRole)?.description}
              </small>
            )}
          </div>
          
          <div className="input-mode-toggle">
            <button 
              className={inputMode === 'text' ? 'active' : ''}
              onClick={() => setInputMode('text')}
            >
              📝 Text Input
            </button>
            <button 
              className={inputMode === 'pdf' ? 'active' : ''}
              onClick={() => setInputMode('pdf')}
            >
              📄 PDF Upload
            </button>
          </div>
          
          {inputMode === 'text' ? (
            <div className="input-group">
              <label>📄 Resume Text</label>
              <textarea 
                placeholder="Paste your resume content here..."
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
              />
            </div>
          ) : (
            <div className="input-group">
              <label>📄 Upload Resume PDF</label>
              <div className="file-upload-wrapper">
                <input 
                  type="file" 
                  accept=".pdf"
                  onChange={handleFileChange}
                  id="pdf-upload"
                  className="file-input"
                />
                <label htmlFor="pdf-upload" className="file-label">
                  {pdfFile ? `✓ ${pdfFile.name}` : '📎 Choose PDF File'}
                </label>
              </div>
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${uploadProgress}%` }}>
                    {uploadProgress}%
                  </div>
                </div>
              )}
            </div>
          )}
          
          <button 
            className="analyze-btn" 
            onClick={handleAnalyze}
            disabled={loading}
          >
            {loading ? '⏳ Analyzing...' : '⚡ Analyze Resume'}
          </button>
        </div>
        
        <div className="result-section">
          {result ? (
            <>
              <div className="score-display">
                <div className="score-circle">
                  <span className="score">{Math.round(result.analysis.totalScore)}</span>
                  <small>ATS Score</small>
                </div>
                <div className="grade-badge">{result.analysis.grade}</div>
              </div>
              
              <div className="score-breakdown">
                <h3>📊 Score Breakdown</h3>
                <div className="breakdown-items">
                  <div className="breakdown-item">
                    <span className="label">Technical Skills</span>
                    <div className="progress-bar-container">
                      <div 
                        className="progress-bar-fill" 
                        style={{ width: `${(result.analysis.breakdown.technicalSkills / 30) * 100}%` }}
                      ></div>
                    </div>
                    <span className="value">{result.analysis.breakdown.technicalSkills}/30</span>
                  </div>
                  
                  <div className="breakdown-item">
                    <span className="label">Experience</span>
                    <div className="progress-bar-container">
                      <div 
                        className="progress-bar-fill" 
                        style={{ width: `${(result.analysis.breakdown.experience / 25) * 100}%` }}
                      ></div>
                    </div>
                    <span className="value">{result.analysis.breakdown.experience}/25</span>
                  </div>
                  
                  <div className="breakdown-item">
                    <span className="label">Education</span>
                    <div className="progress-bar-container">
                      <div 
                        className="progress-bar-fill" 
                        style={{ width: `${(result.analysis.breakdown.education / 15) * 100}%` }}
                      ></div>
                    </div>
                    <span className="value">{result.analysis.breakdown.education}/15</span>
                  </div>
                  
                  <div className="breakdown-item">
                    <span className="label">Keyword Density</span>
                    <div className="progress-bar-container">
                      <div 
                        className="progress-bar-fill" 
                        style={{ width: `${(result.analysis.breakdown.keywordDensity / 15) * 100}%` }}
                      ></div>
                    </div>
                    <span className="value">{result.analysis.breakdown.keywordDensity}/15</span>
                  </div>
                  
                  <div className="breakdown-item">
                    <span className="label">Formatting</span>
                    <div className="progress-bar-container">
                      <div 
                        className="progress-bar-fill" 
                        style={{ width: `${(result.analysis.breakdown.formatting / 10) * 100}%` }}
                      ></div>
                    </div>
                    <span className="value">{result.analysis.breakdown.formatting}/10</span>
                  </div>
                  
                  <div className="breakdown-item">
                    <span className="label">Action Verbs</span>
                    <div className="progress-bar-container">
                      <div 
                        className="progress-bar-fill" 
                        style={{ width: `${(result.analysis.breakdown.actionVerbs / 5) * 100}%` }}
                      ></div>
                    </div>
                    <span className="value">{result.analysis.breakdown.actionVerbs}/5</span>
                  </div>
                </div>
              </div>
              
              <div className="keywords-section">
                <div className="matched-keywords">
                  <h3>✅ Matched Keywords ({result.analysis.matchedKeywords.length})</h3>
                  <div className="keyword-tags">
                    {result.analysis.matchedKeywords.map((keyword, index) => (
                      <span key={index} className="keyword-tag matched">{keyword}</span>
                    ))}
                  </div>
                </div>
                
                {result.analysis.missingKeywords.length > 0 && (
                  <div className="missing-keywords">
                    <h3>❌ Missing Keywords ({result.analysis.missingKeywords.length})</h3>
                    <div className="keyword-tags">
                      {result.analysis.missingKeywords.slice(0, 10).map((keyword, index) => (
                        <span key={index} className="keyword-tag missing">{keyword}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="suggestions">
                <h3>💡 Suggestions for Improvement</h3>
                <ul>
                  {result.analysis.suggestions.map((suggestion, index) => (
                    <li key={index}>{suggestion}</li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <div className="awaiting">
              <span className="icon">⚡</span>
              <h3>Awaiting Analysis</h3>
              <p>Select a role and provide your resume to see detailed ATS score breakdown, matched/missing keywords, and personalized suggestions.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ResumeOptimizer
