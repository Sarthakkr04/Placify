import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { API_BASE_URL as API } from '../api/config';
import './AdminInterviewQuestions.css';

const ROUND_OPTIONS = [
  { value: 'HR',             label: 'HR Round',          icon: '🤝' },
  { value: 'BEHAVIORAL',     label: 'Behavioral',        icon: '🧠' },
  { value: 'TECHNICAL',      label: 'Technical',         icon: '💻' },
  { value: 'SYSTEM_DESIGN',  label: 'System Design',     icon: '🏗️' },
  { value: 'MACHINE_CODING', label: 'Machine Coding',    icon: '⌨️' },
  { value: 'MANAGERIAL',     label: 'Managerial',        icon: '📊' },
];

const DIFF_OPTIONS = ['EASY', 'MEDIUM', 'HARD'];

const DIFF_STYLE = {
  EASY:   { background: '#d1fae5', color: '#065f46' },
  MEDIUM: { background: '#fef3c7', color: '#92400e' },
  HARD:   { background: '#fee2e2', color: '#991b1b' },
};

const EMPTY_FORM = {
  jobRole: '', roundType: 'TECHNICAL', difficulty: 'MEDIUM', question: '', answer: ''
};

export default function AdminInterviewQuestions() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null); // null = add, obj = edit
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterRound, setFilterRound] = useState('');
  const [filterDiff, setFilterDiff] = useState('');
  const [roles, setRoles] = useState([]);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const { token } = useAuth();

  useEffect(() => { fetchAll(); }, []);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/interview/questions/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setQuestions(res.data);
      const uniqueRoles = [...new Set(res.data.map(q => q.jobRole))].sort();
      setRoles(uniqueRoles);
    } catch (e) {
      showToast('error', 'Failed to load questions');
    } finally { setLoading(false); }
  };

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (q) => {
    setEditing(q);
    setForm({
      jobRole: q.jobRole,
      roundType: q.roundType || 'TECHNICAL',
      difficulty: q.difficulty || 'MEDIUM',
      question: q.question,
      answer: q.answer || '',
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.jobRole.trim() || !form.question.trim()) return;
    setSaving(true);
    try {
      if (editing) {
        await axios.put(`${API}/api/interview/questions/${editing.id}`, form, {
          headers: { Authorization: `Bearer ${token}` }
        });
        showToast('success', 'Question updated');
      } else {
        await axios.post(`${API}/api/interview/questions`, form, {
          headers: { Authorization: `Bearer ${token}` }
        });
        showToast('success', 'Question added');
      }
      setShowModal(false);
      fetchAll();
    } catch (e) {
      showToast('error', 'Failed to save question');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/api/interview/questions/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showToast('success', 'Question deleted');
      setConfirmDelete(null);
      fetchAll();
    } catch (e) {
      showToast('error', 'Failed to delete');
    }
  };

  // Filtered list
  const filtered = questions.filter(q => {
    const matchSearch = !search ||
      q.question.toLowerCase().includes(search.toLowerCase()) ||
      q.jobRole.toLowerCase().includes(search.toLowerCase()) ||
      (q.answer || '').toLowerCase().includes(search.toLowerCase());
    const matchRole  = !filterRole  || q.jobRole === filterRole;
    const matchRound = !filterRound || q.roundType === filterRound;
    const matchDiff  = !filterDiff  || q.difficulty === filterDiff;
    return matchSearch && matchRole && matchRound && matchDiff;
  });

  return (
    <div className="aiq-root">
      {/* Toast */}
      {toast && <div className={`aiq-toast aiq-toast--${toast.type}`}>{toast.text}</div>}

      {/* Header */}
      <div className="aiq-header">
        <div>
          <h1 className="aiq-title">🎓 Interview Questions</h1>
          <p className="aiq-sub">{questions.length} questions in database</p>
        </div>
        <button className="aiq-btn aiq-btn--primary" onClick={openAdd}>
          ➕ Add Question
        </button>
      </div>

      {/* Filters */}
      <div className="aiq-filters">
        <input
          className="aiq-search"
          placeholder="🔍 Search questions, roles, answers..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="aiq-select" value={filterRole} onChange={e => setFilterRole(e.target.value)}>
          <option value="">All Roles</option>
          {roles.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
        <select className="aiq-select" value={filterRound} onChange={e => setFilterRound(e.target.value)}>
          <option value="">All Rounds</option>
          {ROUND_OPTIONS.map(r => <option key={r.value} value={r.value}>{r.icon} {r.label}</option>)}
        </select>
        <select className="aiq-select" value={filterDiff} onChange={e => setFilterDiff(e.target.value)}>
          <option value="">All Difficulties</option>
          {DIFF_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        {(search || filterRole || filterRound || filterDiff) && (
          <button className="aiq-clear" onClick={() => { setSearch(''); setFilterRole(''); setFilterRound(''); setFilterDiff(''); }}>
            ✕ Clear
          </button>
        )}
      </div>

      {/* Stats row */}
      <div className="aiq-stats">
        <div className="aiq-stat">
          <span className="aiq-stat-num">{filtered.length}</span>
          <span className="aiq-stat-label">Showing</span>
        </div>
        {ROUND_OPTIONS.map(r => {
          const count = filtered.filter(q => q.roundType === r.value).length;
          if (!count) return null;
          return (
            <div key={r.value} className="aiq-stat">
              <span className="aiq-stat-num">{count}</span>
              <span className="aiq-stat-label">{r.icon} {r.label}</span>
            </div>
          );
        })}
      </div>

      {/* Table */}
      {loading ? (
        <div className="aiq-loading"><div className="aiq-spinner" /> Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="aiq-empty">
          <span>📭</span>
          <p>No questions found. {!search && !filterRole && !filterRound && !filterDiff && 'Click "Add Question" to get started.'}</p>
        </div>
      ) : (
        <div className="aiq-table-wrap">
          <table className="aiq-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Role</th>
                <th>Round</th>
                <th>Difficulty</th>
                <th>Question</th>
                <th>Answer</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((q, i) => {
                const round = ROUND_OPTIONS.find(r => r.value === q.roundType);
                const diff = DIFF_STYLE[q.difficulty] || DIFF_STYLE.MEDIUM;
                return (
                  <tr key={q.id}>
                    <td className="aiq-td-num">{i + 1}</td>
                    <td>
                      <span className="aiq-role-badge">{q.jobRole}</span>
                    </td>
                    <td>
                      <span className="aiq-round-badge">
                        {round?.icon} {round?.label || q.roundType}
                      </span>
                    </td>
                    <td>
                      <span className="aiq-diff-badge" style={diff}>{q.difficulty}</span>
                    </td>
                    <td className="aiq-td-question">
                      <span className="aiq-q-text">{q.question}</span>
                    </td>
                    <td className="aiq-td-answer">
                      <span className="aiq-a-text">{q.answer || '—'}</span>
                    </td>
                    <td>
                      <div className="aiq-row-actions">
                        <button className="aiq-btn-edit" onClick={() => openEdit(q)}>✏️ Edit</button>
                        <button className="aiq-btn-del" onClick={() => setConfirmDelete(q)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="aiq-overlay" onClick={() => setShowModal(false)}>
          <div className="aiq-modal" onClick={e => e.stopPropagation()}>
            <div className="aiq-modal-header">
              <h2>{editing ? '✏️ Edit Question' : '➕ Add Question'}</h2>
              <button className="aiq-modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <form className="aiq-form" onSubmit={handleSave}>
              {/* Row 1: Role + Round + Difficulty */}
              <div className="aiq-form-row">
                <div className="aiq-form-group">
                  <label>Job Role *</label>
                  <input
                    className="aiq-form-input"
                    placeholder="e.g. Software Engineer, All Roles"
                    value={form.jobRole}
                    onChange={e => setForm(f => ({ ...f, jobRole: e.target.value }))}
                    required
                    list="role-suggestions"
                  />
                  <datalist id="role-suggestions">
                    {roles.map(r => <option key={r} value={r} />)}
                    <option value="All Roles" />
                  </datalist>
                </div>

                <div className="aiq-form-group">
                  <label>Round Type *</label>
                  <select
                    className="aiq-form-input"
                    value={form.roundType}
                    onChange={e => setForm(f => ({ ...f, roundType: e.target.value }))}
                  >
                    {ROUND_OPTIONS.map(r => (
                      <option key={r.value} value={r.value}>{r.icon} {r.label}</option>
                    ))}
                  </select>
                </div>

                <div className="aiq-form-group">
                  <label>Difficulty *</label>
                  <select
                    className="aiq-form-input"
                    value={form.difficulty}
                    onChange={e => setForm(f => ({ ...f, difficulty: e.target.value }))}
                  >
                    {DIFF_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>

              {/* Question */}
              <div className="aiq-form-group">
                <label>Question *</label>
                <textarea
                  className="aiq-form-textarea"
                  placeholder="Enter the interview question..."
                  rows={3}
                  value={form.question}
                  onChange={e => setForm(f => ({ ...f, question: e.target.value }))}
                  required
                />
              </div>

              {/* Answer */}
              <div className="aiq-form-group">
                <label>Model Answer</label>
                <textarea
                  className="aiq-form-textarea"
                  placeholder="Enter the model answer / key points to cover..."
                  rows={5}
                  value={form.answer}
                  onChange={e => setForm(f => ({ ...f, answer: e.target.value }))}
                />
              </div>

              <div className="aiq-form-actions">
                <button type="button" className="aiq-btn aiq-btn--ghost" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="aiq-btn aiq-btn--primary" disabled={saving}>
                  {saving ? '⟳ Saving...' : editing ? '✅ Update' : '➕ Add Question'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {confirmDelete && (
        <div className="aiq-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="aiq-confirm" onClick={e => e.stopPropagation()}>
            <div className="aiq-confirm-icon">🗑️</div>
            <h3>Delete Question?</h3>
            <p className="aiq-confirm-q">"{confirmDelete.question.substring(0, 80)}..."</p>
            <div className="aiq-confirm-actions">
              <button className="aiq-btn aiq-btn--ghost" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button className="aiq-btn aiq-btn--danger" onClick={() => handleDelete(confirmDelete.id)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
