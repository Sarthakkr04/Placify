import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { API_BASE_URL as API } from '../api/config';
import './InterviewPrep.css';

const ROUND_META = {
  HR:            { label: 'HR Round',           icon: '🤝', color: '#8b5cf6' },
  BEHAVIORAL:    { label: 'Behavioral Round',   icon: '🧠', color: '#3b82f6' },
  TECHNICAL:     { label: 'Technical Round',    icon: '💻', color: '#059669' },
  SYSTEM_DESIGN: { label: 'System Design',      icon: '🏗️', color: '#d97706' },
  MACHINE_CODING:{ label: 'Machine Coding',     icon: '⌨️', color: '#dc2626' },
  MANAGERIAL:    { label: 'Managerial Round',   icon: '📊', color: '#7c3aed' },
};

const DIFFICULTY_COLOR = {
  EASY:   { bg: '#d1fae5', color: '#065f46' },
  MEDIUM: { bg: '#fef3c7', color: '#92400e' },
  HARD:   { bg: '#fee2e2', color: '#991b1b' },
};

const PRESET_ROLES = [
  'Software Engineer', 'Frontend Developer', 'Backend Developer',
  'Full Stack Developer', 'Data Analyst', 'Data Scientist',
  'DevOps Engineer', 'Product Manager', 'QA Engineer',
];

export default function InterviewPrep() {
  const [step, setStep] = useState('setup'); // setup | simulator
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState('');
  const [customRole, setCustomRole] = useState('');
  const [selectedRound, setSelectedRound] = useState('');
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [flipped, setFlipped] = useState({});
  const [simMode, setSimMode] = useState(false);
  const [simIndex, setSimIndex] = useState(0);
  const [simAnswers, setSimAnswers] = useState({});
  const [simRevealed, setSimRevealed] = useState({});
  const [filter, setFilter] = useState('ALL');
  const { token } = useAuth();

  useEffect(() => { fetchRoles(); }, []);

  const fetchRoles = async () => {
    try {
      const res = await axios.get(`${API}/api/interview/roles`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRoles(res.data.filter(r => r !== 'All Roles'));
    } catch (_) {}
  };

  const handleGenerate = async () => {
    const role = customRole.trim() || selectedRole;
    if (!role) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ jobRole: role });
      if (selectedRound) params.append('roundType', selectedRound);
      const res = await axios.get(`${API}/api/interview/questions?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setQuestions(res.data);
      setFlipped({});
      setSimAnswers({});
      setSimRevealed({});
      setSimIndex(0);
      setStep('simulator');
    } catch (_) {}
    finally { setLoading(false); }
  };

  const toggleFlip = (id) => setFlipped(f => ({ ...f, [id]: !f[id] }));

  const filteredQ = filter === 'ALL'
    ? questions
    : questions.filter(q => q.difficulty === filter);

  const roundGroups = {};
  filteredQ.forEach(q => {
    const r = q.roundType || 'TECHNICAL';
    if (!roundGroups[r]) roundGroups[r] = [];
    roundGroups[r].push(q);
  });

  // ── Simulator mode ──────────────────────────────────────────────────────────
  if (simMode && questions.length > 0) {
    const q = questions[simIndex];
    const total = questions.length;
    const progress = ((simIndex + 1) / total) * 100;
    const meta = ROUND_META[q.roundType] || ROUND_META.TECHNICAL;
    const diff = DIFFICULTY_COLOR[q.difficulty] || DIFFICULTY_COLOR.MEDIUM;

    return (
      <div className="ip-root">
        {/* Sim Header */}
        <div className="sim-header">
          <button className="sim-back" onClick={() => setSimMode(false)}>← Back</button>
          <div className="sim-progress-wrap">
            <div className="sim-progress-bar" style={{ width: `${progress}%` }} />
          </div>
          <span className="sim-counter">{simIndex + 1} / {total}</span>
        </div>

        <div className="sim-body">
          {/* Round + Difficulty */}
          <div className="sim-meta">
            <span className="sim-round" style={{ background: meta.color + '20', color: meta.color }}>
              {meta.icon} {meta.label}
            </span>
            <span className="sim-diff" style={diff}>{q.difficulty}</span>
          </div>

          {/* Question */}
          <div className="sim-question">
            <span className="sim-q-num">Q{simIndex + 1}.</span>
            {q.question}
          </div>

          {/* Answer textarea */}
          <textarea
            className="sim-textarea"
            placeholder="Type your answer here... (optional)"
            value={simAnswers[q.id] || ''}
            onChange={e => setSimAnswers(a => ({ ...a, [q.id]: e.target.value }))}
          />

          {/* Reveal answer */}
          {simRevealed[q.id] ? (
            <div className="sim-answer">
              <div className="sim-answer-label">✅ Model Answer</div>
              <div className="sim-answer-text">{q.answer}</div>
            </div>
          ) : (
            <button className="sim-reveal-btn" onClick={() => setSimRevealed(r => ({ ...r, [q.id]: true }))}>
              Reveal Answer
            </button>
          )}

          {/* Navigation */}
          <div className="sim-nav">
            <button
              className="sim-nav-btn"
              onClick={() => setSimIndex(i => i - 1)}
              disabled={simIndex === 0}
            >← Previous</button>
            {simIndex < total - 1 ? (
              <button className="sim-nav-btn sim-nav-btn--next" onClick={() => setSimIndex(i => i + 1)}>
                Next →
              </button>
            ) : (
              <button className="sim-nav-btn sim-nav-btn--done" onClick={() => setSimMode(false)}>
                ✅ Finish
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── Setup screen ────────────────────────────────────────────────────────────
  if (step === 'setup') {
    return (
      <div className="ip-root">
        <div className="ip-hero">
          <div className="ip-hero-icon">💬</div>
          <h1 className="ip-hero-title">Interview Simulator</h1>
          <p className="ip-hero-sub">
            Generate role-specific technical and behavioral questions curated by AI to ace your next loop.
          </p>
        </div>

        <div className="ip-setup-card">
          {/* Role selection */}
          <div className="ip-section">
            <label className="ip-label">🎯 Select Job Role</label>
            <div className="ip-role-grid">
              {PRESET_ROLES.map(r => (
                <button
                  key={r}
                  className={`ip-role-chip ${selectedRole === r && !customRole ? 'active' : ''}`}
                  onClick={() => { setSelectedRole(r); setCustomRole(''); }}
                >
                  {r}
                </button>
              ))}
            </div>
            <div className="ip-or">or type a custom role</div>
            <input
              className="ip-input"
              placeholder="e.g. iOS Developer, ML Engineer, DevOps..."
              value={customRole}
              onChange={e => { setCustomRole(e.target.value); setSelectedRole(''); }}
            />
          </div>

          {/* Round selection */}
          <div className="ip-section">
            <label className="ip-label">📋 Select Interview Round</label>
            <div className="ip-round-grid">
              <button
                className={`ip-round-chip ${selectedRound === '' ? 'active' : ''}`}
                onClick={() => setSelectedRound('')}
              >
                🎲 All Rounds
              </button>
              {Object.entries(ROUND_META).map(([key, meta]) => (
                <button
                  key={key}
                  className={`ip-round-chip ${selectedRound === key ? 'active' : ''}`}
                  style={selectedRound === key ? { background: meta.color, borderColor: meta.color, color: '#fff' } : { borderColor: meta.color, color: meta.color }}
                  onClick={() => setSelectedRound(key)}
                >
                  {meta.icon} {meta.label}
                </button>
              ))}
            </div>
          </div>

          <button
            className="ip-generate-btn"
            onClick={handleGenerate}
            disabled={loading || (!selectedRole && !customRole.trim())}
          >
            {loading ? '⟳ Generating...' : '⚡ Generate Questions'}
          </button>
        </div>
      </div>
    );
  }

  // ── Results screen ──────────────────────────────────────────────────────────
  const role = customRole.trim() || selectedRole;

  return (
    <div className="ip-root">
      {/* Header */}
      <div className="ip-results-header">
        <div>
          <h1 className="ip-results-title">
            {role}
            {selectedRound && (
              <span className="ip-results-round" style={{ background: (ROUND_META[selectedRound]?.color || '#7c3aed') + '20', color: ROUND_META[selectedRound]?.color || '#7c3aed' }}>
                {ROUND_META[selectedRound]?.icon} {ROUND_META[selectedRound]?.label}
              </span>
            )}
          </h1>
          <p className="ip-results-sub">{questions.length} questions generated</p>
        </div>
        <div className="ip-results-actions">
          <button className="ip-btn ip-btn--sim" onClick={() => { setSimMode(true); setSimIndex(0); }}>
            🎮 Start Simulator
          </button>
          <button className="ip-btn ip-btn--ghost" onClick={() => setStep('setup')}>
            ← Change Role
          </button>
        </div>
      </div>

      {/* Difficulty filter */}
      <div className="ip-filter-row">
        {['ALL', 'EASY', 'MEDIUM', 'HARD'].map(d => (
          <button
            key={d}
            className={`ip-filter-chip ${filter === d ? 'active' : ''}`}
            onClick={() => setFilter(d)}
          >
            {d === 'ALL' ? 'All' : d.charAt(0) + d.slice(1).toLowerCase()}
            <span className="ip-filter-count">
              {d === 'ALL' ? questions.length : questions.filter(q => q.difficulty === d).length}
            </span>
          </button>
        ))}
      </div>

      {/* Questions grouped by round */}
      {Object.entries(roundGroups).map(([round, qs]) => {
        const meta = ROUND_META[round] || { label: round, icon: '❓', color: '#6b7280' };
        return (
          <div key={round} className="ip-round-section">
            <div className="ip-round-header" style={{ borderColor: meta.color }}>
              <span className="ip-round-icon">{meta.icon}</span>
              <span className="ip-round-name" style={{ color: meta.color }}>{meta.label}</span>
              <span className="ip-round-count">{qs.length} questions</span>
            </div>

            <div className="ip-cards-grid">
              {qs.map((q, idx) => {
                const diff = DIFFICULTY_COLOR[q.difficulty] || DIFFICULTY_COLOR.MEDIUM;
                const isFlipped = flipped[q.id];
                return (
                  <div
                    key={q.id}
                    className={`ip-card ${isFlipped ? 'ip-card--flipped' : ''}`}
                    onClick={() => toggleFlip(q.id)}
                  >
                    <div className="ip-card-inner">
                      {/* Front */}
                      <div className="ip-card-front">
                        <div className="ip-card-top">
                          <span className="ip-card-num">Q{idx + 1}</span>
                          <span className="ip-card-diff" style={diff}>{q.difficulty}</span>
                        </div>
                        <p className="ip-card-question">{q.question}</p>
                        <div className="ip-card-hint">Click to reveal answer →</div>
                      </div>
                      {/* Back */}
                      <div className="ip-card-back">
                        <div className="ip-card-top">
                          <span className="ip-card-answer-label">✅ Answer</span>
                          <span className="ip-card-diff" style={diff}>{q.difficulty}</span>
                        </div>
                        <p className="ip-card-answer-text">{q.answer}</p>
                        <div className="ip-card-hint">Click to see question ←</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {filteredQ.length === 0 && (
        <div className="ip-empty">
          <span>📭</span>
          <p>No questions found for this filter.</p>
        </div>
      )}
    </div>
  );
}
