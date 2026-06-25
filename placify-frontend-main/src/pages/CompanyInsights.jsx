import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { API_BASE_URL as API } from '../api/config';
import './CompanyInsights.css';

const DIFFICULTIES = { EASY: { label: 'Easy', color: '#059669', bg: '#d1fae5' }, MEDIUM: { label: 'Medium', color: '#d97706', bg: '#fef3c7' }, HARD: { label: 'Hard', color: '#dc2626', bg: '#fee2e2' } };

export default function CompanyInsights() {
  const [companies, setCompanies] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedName, setSelectedName] = useState('');   // dropdown value
  const [industry, setIndustry] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [selected, setSelected] = useState(null);
  const { token } = useAuth();

  // Derive unique industries from loaded data
  const industries = ['All', ...Array.from(new Set(companies.map(c => c.industry).filter(Boolean))).sort()];

  useEffect(() => { fetchCompanies(); }, []);

  useEffect(() => {
    let list = companies;
    if (selectedName) list = list.filter(c => c.name === selectedName);
    if (industry !== 'All') list = list.filter(c => c.industry === industry);
    if (difficulty !== 'All') list = list.filter(c => c.difficulty === difficulty);
    setFiltered(list);
  }, [selectedName, industry, difficulty, companies]);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/company`, { headers: { Authorization: `Bearer ${token}` } });
      setCompanies(res.data);
      setFiltered(res.data);
    } catch (_) {}
    finally { setLoading(false); }
  };

  if (selected) return <CompanyDetail company={selected} onBack={() => setSelected(null)} />;

  return (
    <div className="ci-root">
      {/* Header */}
      <div className="ci-header">
        <div className="ci-header-icon">📖</div>
        <div>
          <h1 className="ci-title">Company Insights Engine</h1>
          <p className="ci-sub">Decode hiring strategies, interview loops, and skills required for top companies.</p>
        </div>
      </div>

      {/* Dropdown + Filters */}
      <div className="ci-controls">
        {/* Company dropdown */}
        <div className="ci-dropdown-wrap">
          <span className="ci-search-icon">🏢</span>
          <select
            className="ci-company-select"
            value={selectedName}
            onChange={e => setSelectedName(e.target.value)}
          >
            <option value="">All Companies ({companies.length})</option>
            {companies
              .slice()
              .sort((a, b) => a.name.localeCompare(b.name))
              .map(c => (
                <option key={c.id} value={c.name}>
                  {c.name} — {c.industry}
                </option>
              ))}
          </select>
          {selectedName && (
            <button className="ci-clear" onClick={() => setSelectedName('')} title="Clear">✕</button>
          )}
        </div>

        <div className="ci-filters">
          <select className="ci-select" value={industry} onChange={e => { setIndustry(e.target.value); setSelectedName(''); }}>
            {industries.map(i => <option key={i} value={i}>{i}</option>)}
          </select>
          <select className="ci-select" value={difficulty} onChange={e => { setDifficulty(e.target.value); setSelectedName(''); }}>
            <option value="All">All Difficulties</option>
            <option value="EASY">Easy</option>
            <option value="MEDIUM">Medium</option>
            <option value="HARD">Hard</option>
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="ci-stats">
        <span className="ci-stat">{filtered.length} companies</span>
        {['EASY','MEDIUM','HARD'].map(d => {
          const count = filtered.filter(c => c.difficulty === d).length;
          if (!count) return null;
          const s = DIFFICULTIES[d];
          return <span key={d} className="ci-stat-badge" style={{ background: s.bg, color: s.color }}>{count} {s.label}</span>;
        })}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="ci-loading"><div className="ci-spinner" /><span>Loading companies...</span></div>
      ) : filtered.length === 1 && selectedName ? (
        // Single company selected from dropdown — show detail directly
        <CompanyDetail company={filtered[0]} onBack={() => setSelectedName('')} />
      ) : filtered.length === 0 ? (
        <div className="ci-empty">
          <span>🏢</span>
          <p>No companies found. Try a different search or filter.</p>
        </div>
      ) : (
        <div className="ci-grid">
          {filtered.map(c => <CompanyCard key={c.id} company={c} onClick={() => setSelected(c)} />)}
        </div>
      )}
    </div>
  );
}

/* ─── Company Card ─────────────────────────────────────────── */
function CompanyCard({ company: c, onClick }) {
  const diff = DIFFICULTIES[c.difficulty] || DIFFICULTIES.MEDIUM;
  const skills = (c.requiredSkills || '').split(',').slice(0, 4);

  return (
    <div className="ci-card" onClick={onClick} style={{ '--brand': c.color || '#7c3aed' }}>
      <div className="ci-card-top">
        <div className="ci-card-logo" style={{ background: (c.color || '#7c3aed') + '18', color: c.color || '#7c3aed' }}>
          {c.logo || '🏢'}
        </div>
        <div className="ci-card-info">
          <h3 className="ci-card-name">{c.name}</h3>
          <p className="ci-card-industry">{c.industry}</p>
        </div>
        <span className="ci-card-diff" style={{ background: diff.bg, color: diff.color }}>{diff.label}</span>
      </div>

      <p className="ci-card-desc">{c.description?.substring(0, 100)}...</p>

      <div className="ci-card-meta">
        {c.location && <span>📍 {c.location.split('/')[0].trim()}</span>}
        {c.size && <span>👥 {c.size}</span>}
        {c.workCulture && <span>🏢 {c.workCulture}</span>}
      </div>

      {c.salaryRange && (
        <div className="ci-card-salary">💰 {c.salaryRange}</div>
      )}

      <div className="ci-card-skills">
        {skills.map((s, i) => <span key={i} className="ci-skill">{s.trim()}</span>)}
      </div>

      <div className="ci-card-footer">
        {c.rating && <span className="ci-rating">⭐ {c.rating}</span>}
        <button className="ci-unlock-btn" style={{ background: c.color || '#7c3aed' }}>
          View Insights →
        </button>
      </div>
    </div>
  );
}

/* ─── Company Detail ───────────────────────────────────────── */
function CompanyDetail({ company: c, onBack }) {
  const [tab, setTab] = useState('overview');
  const diff = DIFFICULTIES[c.difficulty] || DIFFICULTIES.MEDIUM;

  let rounds = [];
  let tips = [];
  try { rounds = JSON.parse(c.interviewProcess || '[]'); } catch (_) {}
  try { tips = JSON.parse(c.interviewTips || '[]'); } catch (_) {}

  const skills = (c.requiredSkills || '').split(',').map(s => s.trim()).filter(Boolean);
  const techStack = (c.techStack || '').split(',').map(s => s.trim()).filter(Boolean);
  const benefits = (c.benefits || '').split(',').map(s => s.trim()).filter(Boolean);

  return (
    <div className="ci-detail">
      {/* Back */}
      <button className="ci-back" onClick={onBack}>← Back to Companies</button>

      {/* Hero */}
      <div className="ci-detail-hero" style={{ borderTop: `4px solid ${c.color || '#7c3aed'}` }}>
        <div className="ci-detail-logo" style={{ background: (c.color || '#7c3aed') + '18', color: c.color || '#7c3aed' }}>
          {c.logo || '🏢'}
        </div>
        <div className="ci-detail-hero-info">
          <div className="ci-detail-name-row">
            <h1 className="ci-detail-name">{c.name}</h1>
            <span className="ci-card-diff" style={{ background: diff.bg, color: diff.color }}>{diff.label} Interview</span>
          </div>
          <p className="ci-detail-industry">{c.industry} · {c.location}</p>
          <div className="ci-detail-meta">
            {c.founded && <span>🏛️ Founded {c.founded}</span>}
            {c.size && <span>👥 {c.size}</span>}
            {c.rating && <span>⭐ {c.rating} rating</span>}
            {c.workCulture && <span>🏢 {c.workCulture}</span>}
            {c.website && <a href={c.website} target="_blank" rel="noopener noreferrer" className="ci-website">🔗 Website</a>}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="ci-detail-tabs">
        {[['overview','📋 Overview'],['interview','🎯 Interview Process'],['skills','💻 Skills & Tech'],['tips','💡 Tips'],['benefits','🎁 Benefits']].map(([k,l]) => (
          <button key={k} className={`ci-detail-tab ${tab===k?'active':''}`} style={tab===k?{'--tc':c.color||'#7c3aed'}:{}} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="ci-detail-body">
        {tab === 'overview' && (
          <div className="ci-tab-content">
            <Section title="About">
              <p className="ci-text">{c.description}</p>
            </Section>
            <Section title="Hiring Strategy">
              <p className="ci-text">{c.hiringStrategy}</p>
            </Section>
            {c.salaryRange && (
              <Section title="Salary Range">
                <div className="ci-salary-badge">💰 {c.salaryRange}</div>
              </Section>
            )}
          </div>
        )}

        {tab === 'interview' && (
          <div className="ci-tab-content">
            <Section title="Interview Rounds">
              <div className="ci-rounds">
                {rounds.map((round, i) => (
                  <div key={i} className="ci-round">
                    <div className="ci-round-num" style={{ background: c.color || '#7c3aed' }}>{i + 1}</div>
                    <div className="ci-round-text">{round}</div>
                  </div>
                ))}
              </div>
            </Section>
          </div>
        )}

        {tab === 'skills' && (
          <div className="ci-tab-content">
            <Section title="Required Skills">
              <div className="ci-skills-grid">
                {skills.map((s, i) => (
                  <span key={i} className="ci-skill-lg" style={{ borderColor: c.color || '#7c3aed', color: c.color || '#7c3aed' }}>{s}</span>
                ))}
              </div>
            </Section>
            <Section title="Tech Stack">
              <div className="ci-tech-grid">
                {techStack.map((t, i) => (
                  <span key={i} className="ci-tech-chip">{t}</span>
                ))}
              </div>
            </Section>
          </div>
        )}

        {tab === 'tips' && (
          <div className="ci-tab-content">
            <Section title={`${tips.length} Interview Tips for ${c.name}`}>
              <div className="ci-tips">
                {tips.map((tip, i) => (
                  <div key={i} className="ci-tip">
                    <span className="ci-tip-num" style={{ background: c.color || '#7c3aed' }}>{i + 1}</span>
                    <p className="ci-tip-text">{tip}</p>
                  </div>
                ))}
              </div>
            </Section>
          </div>
        )}

        {tab === 'benefits' && (
          <div className="ci-tab-content">
            <Section title="Benefits & Perks">
              <div className="ci-benefits-grid">
                {benefits.map((b, i) => (
                  <div key={i} className="ci-benefit">
                    <span className="ci-benefit-icon">✅</span>
                    <span>{b}</span>
                  </div>
                ))}
              </div>
            </Section>
          </div>
        )}
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="ci-section">
      <h3 className="ci-section-title">{title}</h3>
      {children}
    </div>
  );
}
