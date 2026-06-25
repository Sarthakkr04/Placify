import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL as API } from '../api/config';
import './Dashboard.css';

export default function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [emailSources, setEmailSources] = useState([]);
  const [selectedSource, setSelectedSource] = useState('all');
  const [loading, setLoading] = useState(true);
  const [parsing, setParsing] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [selectedJob, setSelectedJob] = useState(null);
  const [toast, setToast] = useState(null);
  const { token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { 
    fetchSources(); 
    fetchJobs();
  }, []);
  
  useEffect(() => { 
    fetchJobs();
  }, [page, selectedSource]);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchSources = async () => {
    try {
      const res = await axios.get(`${API}/api/email-sources/active`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEmailSources(res.data);
    } catch (_) {}
  };

  const fetchJobs = async () => {
    setLoading(true);
    try {
      let url = `${API}/api/parsed-jobs?page=${page}&size=9`;
      if (selectedSource !== 'all') url += `&source=${selectedSource}`;
      const res = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });
      setJobs(res.data.jobs || []);
      setTotalPages(res.data.totalPages || 0);
      setTotalItems(res.data.totalItems || 0);
    } catch (_) {}
    finally { setLoading(false); }
  };

  const handleParse = async () => {
    setParsing(true);
    try {
      const res = await axios.post(`${API}/api/parsed-jobs/parse`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showToast('success', res.data.message);
      fetchJobs();
    } catch (_) {
      showToast('error', 'Failed to parse. Connect your email first.');
    } finally { setParsing(false); }
  };

  const handleReparse = async () => {
    if (!window.confirm('This will delete all existing parsed jobs and re-parse from scratch. Continue?')) return;
    setParsing(true);
    try {
      const res = await axios.post(`${API}/api/parsed-jobs/reparse`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showToast('success', res.data.message);
      fetchJobs();
    } catch (_) {
      showToast('error', 'Re-parse failed. Make sure your email is connected.');
    } finally { setParsing(false); }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Remove this job?')) return;
    try {
      await axios.delete(`${API}/api/parsed-jobs/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchJobs();
    } catch (_) {}
  };

  const fmtDate = (ts) => {
    if (!ts) return '—';
    const d = new Date(ts);
    const diff = Date.now() - d.getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days}d ago`;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  return (
    <div className="db-root">
      {toast && <div className={`db-toast db-toast--${toast.type}`}>{toast.text}</div>}

      {/* ── Header ── */}
      <div className="db-header">
        <div className="db-header__left">
          <h1 className="db-title">Placement Dashboard</h1>
          <p className="db-sub">
            Browse recommended opportunities and track your applications.
            {totalItems > 0 && <span className="db-count">{totalItems} jobs</span>}
          </p>
        </div>
        <div className="db-header__right">
          <button className="db-btn db-btn--ghost" onClick={() => navigate('/email-inbox')}>
            <IconMail /> Connect Email
          </button>
          <button className="db-btn db-btn--ghost" onClick={handleReparse} disabled={parsing} title="Delete & re-parse all jobs">
            🔁 Re-parse
          </button>
          <button className="db-btn db-btn--primary" onClick={handleParse} disabled={parsing}>
            {parsing ? <><IconSpin /> Parsing…</> : <><IconZap /> Parse Emails</>}
          </button>
        </div>
      </div>

      {/* ── Source Tabs ── */}
      {emailSources.length > 0 && (
        <div className="db-tabs">
          <button
            className={`db-tab ${selectedSource === 'all' ? 'db-tab--active' : ''}`}
            onClick={() => { setSelectedSource('all'); setPage(0); }}
          >
            All
          </button>
          {emailSources.map(s => (
            <button
              key={s.id}
              className={`db-tab ${selectedSource === s.name ? 'db-tab--active' : ''}`}
              style={selectedSource === s.name ? { '--tc': s.color } : { '--tc': s.color }}
              onClick={() => { setSelectedSource(s.name); setPage(0); }}
            >
              <span>{s.icon}</span> {s.name}
            </button>
          ))}
        </div>
      )}

      {/* ── Body ── */}
      {loading ? (
        <div className="db-state">
          <div className="db-spinner" />
          <span>Loading jobs…</span>
        </div>
      ) : jobs.length === 0 ? (
        <div className="db-state">
          <span className="db-state__icon">📭</span>
          <h2>No jobs yet</h2>
          <p>Connect your email and click <b>Parse Emails</b> to pull opportunities from LinkedIn, Naukri, Indeed and more.</p>
          <div className="db-state__actions">
            <button className="db-btn db-btn--primary" onClick={handleParse} disabled={parsing}>
              <IconZap /> Parse Emails
            </button>
            <button className="db-btn db-btn--ghost" onClick={() => navigate('/email-inbox')}>
              <IconMail /> Connect Email
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="db-grid">
            {jobs.map(job => (
              <JobCard
                key={job.id}
                job={job}
                fmtDate={fmtDate}
                onClick={() => setSelectedJob(job)}
                onDelete={handleDelete}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="db-pager">
              <button className="db-pager__btn" onClick={() => setPage(p => p - 1)} disabled={page === 0}>← Prev</button>
              <span className="db-pager__info">{page + 1} / {totalPages}</span>
              <button className="db-pager__btn" onClick={() => setPage(p => p + 1)} disabled={page >= totalPages - 1}>Next →</button>
            </div>
          )}
        </>
      )}

      {selectedJob && (
        <JobModal job={selectedJob} onClose={() => setSelectedJob(null)} fmtDate={fmtDate} />
      )}
    </div>
  );
}

/* ─── Job Card ─────────────────────────────────────────────── */
function JobCard({ job, fmtDate, onClick, onDelete }) {
  const initial = (job.companyName || job.jobTitle || '?')[0].toUpperCase();
  const color = job.sourceColor || '#7c3aed';
  const applyUrl = job.applyLink || buildFallbackUrl(job);

  return (
    <article className="jc" onClick={onClick}>

      {/* ── Top: source badge + apply link ── */}
      <div className="jc__topbar">
        {job.source && (
          <span className="jc__source-badge" style={{ background: color + '18', color }}>
            {job.sourceIcon} {job.source}
          </span>
        )}
        {applyUrl && (
          <a
            href={applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="jc__apply-btn"
            style={{ background: color }}
            onClick={e => e.stopPropagation()}
            title="Apply Now"
          >
            Apply ↗
          </a>
        )}
      </div>

      {/* ── Job Title — most prominent ── */}
      <div className="jc__main">
        <div className="jc__avatar" style={{ background: color + '18', color }}>
          {initial}
        </div>
        <div className="jc__info">
          <h3 className="jc__title">{job.jobTitle || 'Job Opportunity'}</h3>
          <p className="jc__company">
            <IconBuilding size={12} />
            {job.companyName || 'Company'}
            {job.companyRating && <span className="jc__star">★ {job.companyRating}</span>}
          </p>
        </div>
      </div>

      {/* ── Pills ── */}
      <div className="jc__pills">
        {job.location && <span className="jc__pill jc__pill--loc">📍 {job.location}</span>}
        {job.workMode && <span className="jc__pill jc__pill--mode">🏢 {job.workMode}</span>}
        {job.experienceRequired && <span className="jc__pill jc__pill--exp">💼 {job.experienceRequired}</span>}
      </div>

      {/* ── Salary ── */}
      {job.salaryRange && (
        <div className="jc__salary">💰 {job.salaryRange}</div>
      )}

      {/* ── Skills ── */}
      {job.skills && (
        <div className="jc__skills">
          {job.skills.split(',').slice(0, 3).map((s, i) => (
            <span key={i} className="jc__skill">{s.trim()}</span>
          ))}
          {job.skills.split(',').length > 3 && (
            <span className="jc__skill jc__skill--more">+{job.skills.split(',').length - 3}</span>
          )}
        </div>
      )}

      {/* ── Footer ── */}
      <div className="jc__footer">
        <span className="jc__badge">● Actively Hiring</span>
        <div className="jc__actions">
          <span className="jc__date">{fmtDate(job.receivedAt)}</span>
          <button className="jc__view" onClick={onClick}>Details →</button>
          <button className="jc__del" onClick={e => onDelete(job.id, e)} title="Remove">✕</button>
        </div>
      </div>
    </article>
  );
}

/* ─── Modal ─────────────────────────────────────────────────── */
function JobModal({ job, onClose, fmtDate }) {
  const color = job.sourceColor || '#7c3aed';
  const initial = (job.companyName || job.jobTitle || '?')[0].toUpperCase();

  return (
    <div className="jm-overlay" onClick={onClose}>
      <div className="jm" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="jm__head" style={{ borderTop: `3px solid ${color}` }}>
          <div className="jm__avatar" style={{ background: color + '20', color }}>{initial}</div>
          <div className="jm__head-info">
            <h2 className="jm__title">{job.jobTitle || 'Job Opportunity'}</h2>
            <p className="jm__company">
              <IconBuilding size={13} /> {job.companyName}
              {job.companyRating && <span className="jc__star">★ {job.companyRating}</span>}
            </p>
          </div>
          <button className="jm__close" onClick={onClose}>✕</button>
        </div>

        <div className="jm__body">
          {/* Meta grid */}
          <div className="jm__meta">
            {[
              job.location && ['📍', 'Location', job.location],
              job.experienceRequired && ['💼', 'Experience', job.experienceRequired],
              job.salaryRange && ['💰', 'Salary', job.salaryRange],
              job.workMode && ['🏢', 'Work Mode', job.workMode],
              job.receivedAt && ['📅', 'Received', fmtDate(job.receivedAt)],
            ].filter(Boolean).map(([icon, label, val], i) => (
              <div key={i} className="jm__meta-item">
                <span className="jm__meta-label">{icon} {label}</span>
                <span className="jm__meta-val">{val}</span>
              </div>
            ))}
          </div>

          {/* Source */}
          {job.source && (
            <span className="jm__source" style={{ background: color + '18', color }}>
              {job.sourceIcon} {job.source}
            </span>
          )}

          {/* Skills */}
          {job.skills && (
            <div className="jm__section">
              <h4 className="jm__section-title">Skills Required</h4>
              <div className="jm__skills">
                {job.skills.split(',').map((s, i) => (
                  <span key={i} className="jc__skill">{s.trim()}</span>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          {job.jobDescription && (
            <div className="jm__section">
              <h4 className="jm__section-title">Job Description</h4>
              <div className="jm__desc">{job.jobDescription}</div>
            </div>
          )}

          {/* Apply */}
          {job.applyLink && (
            <a href={job.applyLink} target="_blank" rel="noopener noreferrer" className="jm__apply">
              Apply Now →
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Fallback apply URL — always returns something ─────────── */
function buildFallbackUrl(job) {
  const title = (job.jobTitle || '').trim();
  const company = (job.companyName || '').trim();
  const q = encodeURIComponent([title, company].filter(Boolean).join(' '));
  const src = (job.source || '').toLowerCase();
  const senderEmail = (job.senderEmail || '').toLowerCase();

  // Detect source from sender email if source field is missing
  const isNaukri   = src.includes('naukri')   || senderEmail.includes('naukri');
  const isLinkedIn = src.includes('linkedin') || senderEmail.includes('linkedin');
  const isIndeed   = src.includes('indeed')   || senderEmail.includes('indeed');

  if (isNaukri)   return `https://www.naukri.com/${encodeURIComponent((title || 'jobs').toLowerCase().replace(/\s+/g, '-'))}-jobs?q=${q}`;
  if (isLinkedIn) return `https://www.linkedin.com/jobs/search/?keywords=${q}&location=India`;
  if (isIndeed)   return `https://in.indeed.com/jobs?q=${q}&l=India`;
  // Generic fallback — Google job search
  return `https://www.google.com/search?q=${q}+job+apply+site:naukri.com+OR+site:linkedin.com`;
}

/* ─── Tiny Icons ─────────────────────────────────────────────── */
const IconZap = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
  </svg>
);
const IconMail = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
    <polyline points="22,6 12,13 2,6"/>
  </svg>
);
const IconBuilding = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 9h1v1H9zM14 9h1v1h-1zM9 14h1v1H9zM14 14h1v1h-1z"/>
  </svg>
);
const IconExternal = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
    <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
  </svg>
);
const IconSpin = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'spin 1s linear infinite' }}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
  </svg>
);
