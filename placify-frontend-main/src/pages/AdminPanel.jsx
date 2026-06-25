
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { API_BASE_URL as API } from '../api/config';
import './AdminPanel.css';

const ROUND_OPTIONS = [
  { value: 'HR', label: 'HR Round', icon: '🤝' },
  { value: 'BEHAVIORAL', label: 'Behavioral', icon: '🧠' },
  { value: 'TECHNICAL', label: 'Technical', icon: '💻' },
  { value: 'SYSTEM_DESIGN', label: 'System Design', icon: '🏗️' },
  { value: 'MACHINE_CODING', label: 'Machine Coding', icon: '⌨️' },
  { value: 'MANAGERIAL', label: 'Managerial', icon: '📊' },
];
const DIFF_OPTIONS = ['EASY', 'MEDIUM', 'HARD'];
const DIFF_STYLE = {
  EASY: { background: '#d1fae5', color: '#065f46' },
  MEDIUM: { background: '#fef3c7', color: '#92400e' },
  HARD: { background: '#fee2e2', color: '#991b1b' },
};
const ICON_OPTIONS = ['💼','📧','📨','📬','📊','🎯','🏢','💻','🌐','📱'];

const TABS = [
  { key: 'overview',   icon: '📊', label: 'Overview' },
  { key: 'users',      icon: '👥', label: 'Users' },
  { key: 'companies',  icon: '🏢', label: 'Companies' },
  { key: 'jobs',       icon: '💼', label: 'Jobs' },
  { key: 'resumes',    icon: '📄', label: 'Resumes' },
  { key: 'sources',    icon: '📬', label: 'Email Sources' },
  { key: 'questions',  icon: '🎓', label: 'Interview Q&A' },
  { key: 'ats',        icon: '⚙️', label: 'ATS Config' },
];

export default function AdminPanel() {
  const [tab, setTab] = useState('overview');
  const [toast, setToast] = useState(null);
  const { token } = useAuth();

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <div className="ap-root">
      {toast && <div className={`ap-toast ap-toast--${toast.type}`}>{toast.text}</div>}

      <div className="ap-header">
        <h1 className="ap-title">⚙️ Admin Control Panel</h1>
        <p className="ap-sub">Full control over every feature of the platform</p>
      </div>

      <div className="ap-tabs">
        {TABS.map(t => (
          <button key={t.key} className={`ap-tab ${tab === t.key ? 'ap-tab--active' : ''}`} onClick={() => setTab(t.key)}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <div className="ap-body">
        {tab === 'overview'   && <OverviewTab   token={token} />}
        {tab === 'users'      && <UsersTab      token={token} showToast={showToast} />}
        {tab === 'companies'  && <CompaniesTab  token={token} showToast={showToast} />}
        {tab === 'jobs'       && <JobsTab       token={token} showToast={showToast} />}
        {tab === 'resumes'    && <ResumesTab    token={token} showToast={showToast} />}
        {tab === 'sources'    && <SourcesTab    token={token} showToast={showToast} />}
        {tab === 'questions'  && <QuestionsTab  token={token} showToast={showToast} />}
        {tab === 'ats'        && <AtsTab        token={token} showToast={showToast} />}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   OVERVIEW TAB
═══════════════════════════════════════════════════════════ */
function OverviewTab({ token }) {
  const [stats, setStats] = useState(null);
  const [atsStats, setAtsStats] = useState(null);

  useEffect(() => {
    const h = { Authorization: `Bearer ${token}` };
    axios.get(`${API}/api/admin/users/stats`, { headers: h }).then(r => setStats(r.data)).catch(() => {});
    axios.get(`${API}/api/admin/ats/stats`, { headers: h }).then(r => setAtsStats(r.data)).catch(() => {});
  }, []);

  const cards = [
    { icon: '👥', label: 'Total Users',      val: stats?.totalUsers ?? '—',      color: '#7c3aed' },
    { icon: '✅', label: 'Active Users',     val: stats?.activeUsers ?? '—',     color: '#059669' },
    { icon: '✉️', label: 'Verified Users',   val: stats?.verifiedUsers ?? '—',   color: '#3b82f6' },
    { icon: '🔒', label: 'Inactive Users',   val: stats?.inactiveUsers ?? '—',   color: '#ef4444' },
    { icon: '🎯', label: 'Job Roles (ATS)',  val: atsStats?.totalJobRoles ?? '—', color: '#f59e0b' },
    { icon: '🔑', label: 'Skill Keywords',   val: atsStats?.totalKeywords ?? '—', color: '#8b5cf6' },
    { icon: '⚡', label: 'Action Verbs',     val: atsStats?.totalActionVerbs ?? '—', color: '#06b6d4' },
    { icon: '⚙️', label: 'ATS Configs',      val: atsStats?.totalConfigurations ?? '—', color: '#64748b' },
  ];

  return (
    <div className="ap-section">
      <div className="ap-overview-grid">
        {cards.map(c => (
          <div key={c.label} className="ap-ov-card" style={{ borderTop: `3px solid ${c.color}` }}>
            <span className="ap-ov-icon">{c.icon}</span>
            <span className="ap-ov-val" style={{ color: c.color }}>{c.val}</span>
            <span className="ap-ov-label">{c.label}</span>
          </div>
        ))}
      </div>
      <div className="ap-ov-info">
        <h3>🚀 Platform Features</h3>
        <div className="ap-feature-grid">
          {[
            ['👥 Users', 'Manage accounts, roles, enable/disable'],
            ['🏢 Companies', 'Company profiles, hiring info, interview process'],
            ['💼 Jobs', 'Job listings visible on dashboard'],
            ['📄 Resumes', 'All user resumes with ATS scores'],
            ['📬 Email Sources', 'LinkedIn, Naukri, Indeed — filter job emails'],
            ['🎓 Interview Q&A', 'Question bank by role and round type'],
            ['⚙️ ATS Config', 'Job roles, skill keywords, action verbs, scoring'],
          ].map(([title, desc]) => (
            <div key={title} className="ap-feature-card">
              <div className="ap-feature-title">{title}</div>
              <div className="ap-feature-desc">{desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   USERS TAB
═══════════════════════════════════════════════════════════ */
function UsersTab({ token, showToast }) {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => { fetchUsers(); fetchStats(); }, [page, pageSize]);

  const h = { Authorization: `Bearer ${token}` };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const r = await axios.get(`${API}/api/admin/users?page=${page}&size=${pageSize}&sortBy=id&sortDir=desc`, { headers: h });
      setUsers(r.data.users || []);
      setTotalPages(r.data.totalPages || 0);
      setTotalItems(r.data.totalItems || 0);
    } catch (_) { showToast('error', 'Failed to load users'); }
    finally { setLoading(false); }
  };

  const fetchStats = async () => {
    try { const r = await axios.get(`${API}/api/admin/users/stats`, { headers: h }); setStats(r.data); } catch (_) {}
  };

  const toggleStatus = async (id, enabled) => {
    try {
      await axios.put(`${API}/api/admin/users/${id}/toggle-status`, {}, { headers: h });
      showToast('success', `User ${enabled ? 'deactivated' : 'activated'}`);
      fetchUsers(); fetchStats();
    } catch (_) { showToast('error', 'Failed'); }
  };

  const deleteUser = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"?`)) return;
    try {
      await axios.delete(`${API}/api/admin/users/${id}`, { headers: h });
      showToast('success', 'User deleted'); fetchUsers(); fetchStats();
    } catch (_) { showToast('error', 'Failed to delete'); }
  };

  const filtered = users.filter(u =>
    u.username?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.fullName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="ap-section">
      {stats && (
        <div className="ap-stats">
          {[['👥','Total',stats.totalUsers],['✅','Active',stats.activeUsers],['🔒','Inactive',stats.inactiveUsers],['✉️','Verified',stats.verifiedUsers]].map(([ic,lb,v]) => (
            <div key={lb} className="ap-stat-card"><span className="ap-stat-icon">{ic}</span><span className="ap-stat-val">{v}</span><span className="ap-stat-label">{lb}</span></div>
          ))}
        </div>
      )}
      <div className="ap-controls">
        <input className="ap-search" placeholder="🔍 Search users..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="ap-select" value={pageSize} onChange={e => { setPageSize(+e.target.value); setPage(0); }}>
          {[5,10,20,50].map(n => <option key={n} value={n}>{n} per page</option>)}
        </select>
      </div>
      {loading ? <Spinner /> : (
        <div className="ap-table-wrap">
          <table className="ap-table">
            <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.length === 0 ? <tr><td colSpan={6}><Empty text="No users found" /></td></tr> :
                filtered.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div className="ap-user-cell">
                        <div className="ap-avatar">{(u.fullName||u.username||'U')[0].toUpperCase()}</div>
                        <div><div className="ap-user-name">{u.fullName||u.username}</div><div className="ap-user-sub">@{u.username}</div></div>
                      </div>
                    </td>
                    <td className="ap-td-sm">{u.email}</td>
                    <td>{u.roles?.map((r,i) => <span key={i} className="ap-role-badge">{(typeof r==='string'?r:r.name)?.replace('ROLE_','')}</span>)}</td>
                    <td><span className={`ap-status ${u.enabled?'ap-status--on':'ap-status--off'}`}>{u.enabled?'● Active':'● Inactive'}</span></td>
                    <td className="ap-td-sm">{u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}) : '—'}</td>
                    <td>
                      <div className="ap-row-actions">
                        <button className={`ap-btn-sm ${u.enabled?'ap-btn-sm--warn':'ap-btn-sm--ok'}`} onClick={() => toggleStatus(u.id, u.enabled)} title={u.enabled?'Deactivate':'Activate'}>{u.enabled?'🔒':'🔓'}</button>
                        <button className="ap-btn-sm ap-btn-sm--del" onClick={() => deleteUser(u.id, u.username)} title="Delete">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      )}
      {totalPages > 1 && (
        <div className="ap-pager">
          <span className="ap-pager-info">{page*pageSize+1}–{Math.min((page+1)*pageSize,totalItems)} of {totalItems}</span>
          <div className="ap-pager-btns">
            <button className="ap-pg-btn" onClick={() => setPage(0)} disabled={page===0}>⟪</button>
            <button className="ap-pg-btn" onClick={() => setPage(p=>p-1)} disabled={page===0}>‹</button>
            {[...Array(totalPages)].map((_,i) => {
              if (i===0||i===totalPages-1||Math.abs(i-page)<=1) return <button key={i} className={`ap-pg-btn ${page===i?'active':''}`} onClick={() => setPage(i)}>{i+1}</button>;
              if (Math.abs(i-page)===2) return <span key={i} className="ap-pg-dots">…</span>;
              return null;
            })}
            <button className="ap-pg-btn" onClick={() => setPage(p=>p+1)} disabled={page>=totalPages-1}>›</button>
            <button className="ap-pg-btn" onClick={() => setPage(totalPages-1)} disabled={page>=totalPages-1}>⟫</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   COMPANIES TAB
═══════════════════════════════════════════════════════════ */
const EMPTY_COMPANY = {
  name:'', industry:'', location:'', website:'', logo:'🏢', color:'#7c3aed',
  size:'', founded:'', rating:'', description:'', hiringStrategy:'',
  interviewProcess:'', requiredSkills:'', techStack:'', interviewTips:'',
  salaryRange:'', benefits:'', difficulty:'MEDIUM', workCulture:'Hybrid'
};
const DIFF_COLORS = { EASY:'#059669', MEDIUM:'#d97706', HARD:'#dc2626' };
const DIFF_BG     = { EASY:'#d1fae5', MEDIUM:'#fef3c7', HARD:'#fee2e2' };
const COMPANY_ICONS = ['🏢','🔵','🟦','🟠','🟡','🔴','🟣','⚫','🔷','🟢','🔶','💼'];

function CompaniesTab({ token, showToast }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_COMPANY);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const h = { Authorization: `Bearer ${token}` };

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try { const r = await axios.get(`${API}/api/company`, { headers: h }); setItems(r.data); }
    catch (_) { showToast('error','Failed to load companies'); }
    finally { setLoading(false); }
  };

  const openAdd  = () => { setEditing(null); setForm(EMPTY_COMPANY); setShowModal(true); };
  const openEdit = (c) => {
    setEditing(c);
    setForm({
      name: c.name||'', industry: c.industry||'', location: c.location||'',
      website: c.website||'', logo: c.logo||'🏢', color: c.color||'#7c3aed',
      size: c.size||'', founded: c.founded||'', rating: c.rating||'',
      description: c.description||'', hiringStrategy: c.hiringStrategy||'',
      interviewProcess: c.interviewProcess||'', requiredSkills: c.requiredSkills||'',
      techStack: c.techStack||'', interviewTips: c.interviewTips||'',
      salaryRange: c.salaryRange||'', benefits: c.benefits||'',
      difficulty: c.difficulty||'MEDIUM', workCulture: c.workCulture||'Hybrid'
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await axios.put(`${API}/api/company/${editing.id}`, form, { headers: h }); showToast('success','Company updated'); }
      else { await axios.post(`${API}/api/company`, form, { headers: h }); showToast('success','Company added'); }
      setShowModal(false); fetchAll();
    } catch (_) { showToast('error','Failed to save'); }
    finally { setSaving(false); }
  };

  const del = async (id) => {
    if (!window.confirm('Delete this company?')) return;
    try { await axios.delete(`${API}/api/company/${id}`, { headers: h }); showToast('success','Deleted'); fetchAll(); }
    catch (_) { showToast('error','Failed'); }
  };

  const filtered = items.filter(c =>
    !search || c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.industry||'').toLowerCase().includes(search.toLowerCase())
  );

  const F = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  return (
    <div className="ap-section">
      <div className="ap-section-header">
        <input className="ap-search" style={{maxWidth:260}} placeholder="🔍 Search companies..." value={search} onChange={e=>setSearch(e.target.value)} />
        <button className="ap-btn ap-btn--primary" onClick={openAdd}>➕ Add Company</button>
      </div>

      {loading ? <Spinner /> : (
        <div className="ap-table-wrap">
          <table className="ap-table">
            <thead>
              <tr><th>#</th><th>Company</th><th>Industry</th><th>Difficulty</th><th>Salary</th><th>Culture</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.length===0 ? <tr><td colSpan={7}><Empty text="No companies found" /></td></tr> :
                filtered.map((c,i) => (
                  <tr key={c.id}>
                    <td className="ap-td-num">{i+1}</td>
                    <td>
                      <div className="ap-user-cell">
                        <div className="ap-avatar" style={{ background:(c.color||'#7c3aed')+'20', color:c.color||'#7c3aed', fontSize:18 }}>{c.logo||'🏢'}</div>
                        <div>
                          <div className="ap-user-name">{c.name}</div>
                          <div className="ap-user-sub">{c.location||'—'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="ap-td-sm">{c.industry||'—'}</td>
                    <td>
                      {c.difficulty && (
                        <span className="ap-diff-badge" style={{ background:DIFF_BG[c.difficulty]||'#f3f4f6', color:DIFF_COLORS[c.difficulty]||'#374151' }}>
                          {c.difficulty}
                        </span>
                      )}
                    </td>
                    <td className="ap-td-sm">{c.salaryRange||'—'}</td>
                    <td className="ap-td-sm">{c.workCulture||'—'}</td>
                    <td>
                      <div className="ap-row-actions">
                        <button className="ap-btn-sm ap-btn-sm--blue" onClick={() => openEdit(c)}>✏️</button>
                        <button className="ap-btn-sm ap-btn-sm--del" onClick={() => del(c.id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <Modal title={editing ? `✏️ Edit — ${editing.name}` : '➕ Add Company'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSave} className="ap-form">

            {/* Row 1: Name + Industry */}
            <div className="ap-form-row2">
              <FormGroup label="Company Name *">
                <input className="ap-input" value={form.name} onChange={F('name')} placeholder="e.g. Google" required />
              </FormGroup>
              <FormGroup label="Industry">
                <input className="ap-input" value={form.industry} onChange={F('industry')} placeholder="e.g. Technology" />
              </FormGroup>
            </div>

            {/* Row 2: Location + Website */}
            <div className="ap-form-row2">
              <FormGroup label="Location">
                <input className="ap-input" value={form.location} onChange={F('location')} placeholder="e.g. Bangalore, India" />
              </FormGroup>
              <FormGroup label="Website">
                <input className="ap-input" value={form.website} onChange={F('website')} placeholder="https://..." />
              </FormGroup>
            </div>

            {/* Row 3: Logo + Color + Size + Founded + Rating */}
            <div className="ap-form-row3">
              <FormGroup label="Logo Emoji">
                <div className="ap-icon-grid" style={{gridTemplateColumns:'repeat(6,1fr)'}}>
                  {COMPANY_ICONS.map(ic => (
                    <button key={ic} type="button" className={`ap-icon-btn ${form.logo===ic?'active':''}`} onClick={() => setForm(f=>({...f,logo:ic}))}>{ic}</button>
                  ))}
                </div>
              </FormGroup>
              <FormGroup label="Brand Color">
                <input type="color" className="ap-color-input" value={form.color} onChange={F('color')} />
              </FormGroup>
              <FormGroup label="Size">
                <input className="ap-input" value={form.size} onChange={F('size')} placeholder="e.g. 10K+ employees" />
              </FormGroup>
            </div>

            {/* Row 4: Founded + Rating + Difficulty + Work Culture */}
            <div className="ap-form-row2">
              <FormGroup label="Founded Year">
                <input className="ap-input" value={form.founded} onChange={F('founded')} placeholder="e.g. 1998" />
              </FormGroup>
              <FormGroup label="Rating (out of 5)">
                <input className="ap-input" value={form.rating} onChange={F('rating')} placeholder="e.g. 4.2" />
              </FormGroup>
            </div>

            <div className="ap-form-row2">
              <FormGroup label="Interview Difficulty">
                <select className="ap-input" value={form.difficulty} onChange={F('difficulty')}>
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HARD">Hard</option>
                </select>
              </FormGroup>
              <FormGroup label="Work Culture">
                <select className="ap-input" value={form.workCulture} onChange={F('workCulture')}>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="In-office">In-office</option>
                </select>
              </FormGroup>
            </div>

            {/* Salary Range */}
            <FormGroup label="Salary Range">
              <input className="ap-input" value={form.salaryRange} onChange={F('salaryRange')} placeholder="e.g. ₹15L – ₹50L" />
            </FormGroup>

            {/* Description */}
            <FormGroup label="Company Description">
              <textarea className="ap-textarea" rows={2} value={form.description} onChange={F('description')} placeholder="Brief company overview..." />
            </FormGroup>

            {/* Hiring Strategy */}
            <FormGroup label="Hiring Strategy">
              <textarea className="ap-textarea" rows={2} value={form.hiringStrategy} onChange={F('hiringStrategy')} placeholder="What does this company look for in candidates?" />
            </FormGroup>

            {/* Interview Process — JSON array */}
            <FormGroup label='Interview Process (JSON array, e.g. ["Round 1","Round 2"])'>
              <textarea className="ap-textarea" rows={3} value={form.interviewProcess} onChange={F('interviewProcess')} placeholder='["Resume Screen","Phone Screen","Onsite x4","Offer"]' />
            </FormGroup>

            {/* Required Skills */}
            <FormGroup label="Required Skills (comma-separated)">
              <textarea className="ap-textarea" rows={2} value={form.requiredSkills} onChange={F('requiredSkills')} placeholder="Data Structures, Algorithms, System Design, Java" />
            </FormGroup>

            {/* Tech Stack */}
            <FormGroup label="Tech Stack (comma-separated)">
              <textarea className="ap-textarea" rows={2} value={form.techStack} onChange={F('techStack')} placeholder="Java, Python, Kubernetes, AWS, React" />
            </FormGroup>

            {/* Interview Tips — JSON array */}
            <FormGroup label='Interview Tips (JSON array, e.g. ["Tip 1","Tip 2"])'>
              <textarea className="ap-textarea" rows={4} value={form.interviewTips} onChange={F('interviewTips')} placeholder='["Practice LeetCode Hard","Know system design deeply","Use STAR method"]' />
            </FormGroup>

            {/* Benefits */}
            <FormGroup label="Benefits (comma-separated)">
              <textarea className="ap-textarea" rows={2} value={form.benefits} onChange={F('benefits')} placeholder="Health insurance, Stock options, Free meals, Flexible work" />
            </FormGroup>

            <ModalActions onCancel={() => setShowModal(false)} saving={saving} label={editing ? 'Update Company' : 'Add Company'} />
          </form>
        </Modal>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   JOBS TAB
═══════════════════════════════════════════════════════════ */
function JobsTab({ token, showToast }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title:'', company:'', salary:'', deadline:'', status:'Actively Hiring' });
  const [saving, setSaving] = useState(false);
  const h = { Authorization: `Bearer ${token}` };

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try { const r = await axios.get(`${API}/api/jobs`, { headers: h }); setItems(r.data); }
    catch (_) { showToast('error','Failed to load jobs'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditing(null); setForm({ title:'',company:'',salary:'',deadline:'',status:'Actively Hiring' }); setShowModal(true); };
  const openEdit = (j) => { setEditing(j); setForm({ title:j.title||'',company:j.company||'',salary:j.salary||'',deadline:j.deadline||'',status:j.status||'Actively Hiring' }); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await axios.put(`${API}/api/jobs/${editing.id}`, form, { headers: h }); showToast('success','Job updated'); }
      else { await axios.post(`${API}/api/jobs`, form, { headers: h }); showToast('success','Job added'); }
      setShowModal(false); fetchAll();
    } catch (_) { showToast('error','Failed to save'); }
    finally { setSaving(false); }
  };

  const del = async (id) => {
    if (!window.confirm('Delete this job?')) return;
    try { await axios.delete(`${API}/api/jobs/${id}`, { headers: h }); showToast('success','Deleted'); fetchAll(); }
    catch (_) { showToast('error','Failed'); }
  };

  return (
    <div className="ap-section">
      <div className="ap-section-header"><span>{items.length} jobs</span><button className="ap-btn ap-btn--primary" onClick={openAdd}>➕ Add Job</button></div>
      {loading ? <Spinner /> : (
        <div className="ap-table-wrap">
          <table className="ap-table">
            <thead><tr><th>#</th><th>Title</th><th>Company</th><th>Salary</th><th>Deadline</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {items.length===0 ? <tr><td colSpan={7}><Empty text="No jobs yet" /></td></tr> :
                items.map((j,i) => (
                  <tr key={j.id}>
                    <td className="ap-td-num">{i+1}</td>
                    <td><strong>{j.title}</strong></td>
                    <td className="ap-td-sm">{j.company}</td>
                    <td className="ap-td-sm">{j.salary ? `$${Number(j.salary).toLocaleString()}` : '—'}</td>
                    <td className="ap-td-sm">{j.deadline||'—'}</td>
                    <td><span className="ap-status ap-status--on">{j.status||'Active'}</span></td>
                    <td><div className="ap-row-actions"><button className="ap-btn-sm ap-btn-sm--blue" onClick={() => openEdit(j)}>✏️</button><button className="ap-btn-sm ap-btn-sm--del" onClick={() => del(j.id)}>🗑️</button></div></td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      )}
      {showModal && (
        <Modal title={editing?'Edit Job':'Add Job'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSave} className="ap-form">
            <div className="ap-form-row2">
              <FormGroup label="Job Title *"><input className="ap-input" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} required /></FormGroup>
              <FormGroup label="Company *"><input className="ap-input" value={form.company} onChange={e=>setForm(f=>({...f,company:e.target.value}))} required /></FormGroup>
            </div>
            <div className="ap-form-row2">
              <FormGroup label="Salary"><input className="ap-input" type="number" value={form.salary} onChange={e=>setForm(f=>({...f,salary:e.target.value}))} placeholder="e.g. 120000" /></FormGroup>
              <FormGroup label="Deadline"><input className="ap-input" type="date" value={form.deadline} onChange={e=>setForm(f=>({...f,deadline:e.target.value}))} /></FormGroup>
            </div>
            <FormGroup label="Status">
              <select className="ap-input" value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
                <option>Actively Hiring</option><option>Closed</option><option>Paused</option>
              </select>
            </FormGroup>
            <ModalActions onCancel={() => setShowModal(false)} saving={saving} label={editing?'Update':'Create'} />
          </form>
        </Modal>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   RESUMES TAB
═══════════════════════════════════════════════════════════ */
function ResumesTab({ token, showToast }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedResume, setSelectedResume] = useState(null);
  const h = { Authorization: `Bearer ${token}` };

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try { const r = await axios.get(`${API}/api/resume/all`, { headers: h }); setItems(r.data); }
    catch (_) { showToast('error','Failed to load resumes'); }
    finally { setLoading(false); }
  };

  const viewResume = (resume) => {
    setSelectedResume(resume);
    setShowModal(true);
  };

  const openPdf = async (resumeId) => {
    try {
      const response = await axios.get(`${API}/api/resume/download/${resumeId}`, {
        headers: h,
        responseType: 'blob'
      });
      
      // Create blob URL and open in new tab
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
      
      // Clean up the URL after a delay
      setTimeout(() => window.URL.revokeObjectURL(url), 100);
    } catch (err) {
      showToast('error', 'Failed to open PDF');
      console.error('PDF open error:', err);
    }
  };

  const del = async (id) => {
    if (!window.confirm('Delete this resume?')) return;
    try { await axios.delete(`${API}/api/resume/${id}`, { headers: h }); showToast('success','Deleted'); fetchAll(); }
    catch (_) { showToast('error','Failed'); }
  };

  const scoreColor = (s) => {
    if (!s) return '#9ca3af';
    if (s >= 80) return '#059669';
    if (s >= 60) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="ap-section">
      <div className="ap-section-header"><span>{items.length} resumes</span></div>
      {loading ? <Spinner /> : (
        <div className="ap-table-wrap">
          <table className="ap-table">
            <thead><tr><th>#</th><th>User</th><th>Target Role</th><th>ATS Score</th><th>Keywords</th><th>Created</th><th>Actions</th></tr></thead>
            <tbody>
              {items.length===0 ? <tr><td colSpan={7}><Empty text="No resumes yet" /></td></tr> :
                items.map((r,i) => (
                  <tr key={r.id}>
                    <td className="ap-td-num">{i+1}</td>
                    <td><span className="ap-role-badge">{r.user?.username||'—'}</span></td>
                    <td className="ap-td-sm">{r.targetRole||'—'}</td>
                    <td>
                      <span className="ap-score-badge" style={{ background: scoreColor(r.atsScore)+'20', color: scoreColor(r.atsScore) }}>
                        {r.atsScore ? `${Math.round(r.atsScore)}%` : '—'}
                      </span>
                    </td>
                    <td className="ap-td-sm"><span className="ap-clamp">{r.keywords||'—'}</span></td>
                    <td className="ap-td-sm">{r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}) : '—'}</td>
                    <td>
                      <div className="ap-row-actions">
                        <button className="ap-btn-sm ap-btn-sm--blue" onClick={() => viewResume(r)} title="View Resume">👁️</button>
                        <button className="ap-btn-sm ap-btn-sm--del" onClick={() => del(r.id)} title="Delete">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      )}

      {showModal && selectedResume && (
        <Modal title={`📄 Resume — ${selectedResume.user?.username || 'User'}`} onClose={() => setShowModal(false)}>
          <div className="ap-resume-view">
            <div className="ap-resume-header">
              <div className="ap-resume-info-grid">
                <div className="ap-resume-info-item">
                  <span className="ap-resume-label">User:</span>
                  <span className="ap-resume-value">{selectedResume.user?.username || '—'}</span>
                </div>
                <div className="ap-resume-info-item">
                  <span className="ap-resume-label">Email:</span>
                  <span className="ap-resume-value">{selectedResume.user?.email || '—'}</span>
                </div>
                <div className="ap-resume-info-item">
                  <span className="ap-resume-label">Target Role:</span>
                  <span className="ap-resume-value">{selectedResume.targetRole || '—'}</span>
                </div>
                <div className="ap-resume-info-item">
                  <span className="ap-resume-label">ATS Score:</span>
                  <span className="ap-score-badge" style={{ background: scoreColor(selectedResume.atsScore)+'20', color: scoreColor(selectedResume.atsScore) }}>
                    {selectedResume.atsScore ? `${Math.round(selectedResume.atsScore)}%` : '—'}
                  </span>
                </div>
                <div className="ap-resume-info-item">
                  <span className="ap-resume-label">Created:</span>
                  <span className="ap-resume-value">
                    {selectedResume.createdAt ? new Date(selectedResume.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric', hour:'2-digit', minute:'2-digit'}) : '—'}
                  </span>
                </div>
                {selectedResume.fileName && (
                  <div className="ap-resume-info-item">
                    <span className="ap-resume-label">File:</span>
                    <span className="ap-resume-value">{selectedResume.fileName}</span>
                  </div>
                )}
              </div>
              
              {selectedResume.filePath && (
                <div style={{ marginTop: '16px' }}>
                  <button className="ap-btn ap-btn--primary" onClick={() => openPdf(selectedResume.id)}>
                    📄 Open PDF in New Tab
                  </button>
                </div>
              )}
            </div>

            {selectedResume.keywords && (
              <div className="ap-resume-section">
                <h4 className="ap-resume-section-title">🔑 Matched Keywords</h4>
                <div className="ap-resume-keywords">
                  {selectedResume.keywords.split(',').map((kw, idx) => (
                    <span key={idx} className="ap-keyword-tag">{kw.trim()}</span>
                  ))}
                </div>
              </div>
            )}

            {selectedResume.resumeText && (
              <div className="ap-resume-section">
                <h4 className="ap-resume-section-title">📝 Resume Content</h4>
                <div className="ap-resume-text">{selectedResume.resumeText}</div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   EMAIL SOURCES TAB
═══════════════════════════════════════════════════════════ */
function SourcesTab({ token, showToast }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name:'', domain:'', emailPattern:'', icon:'📧', color:'#6B7280', isActive:true });
  const [saving, setSaving] = useState(false);
  const h = { Authorization: `Bearer ${token}` };

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try { const r = await axios.get(`${API}/api/email-sources`, { headers: h }); setItems(r.data); }
    catch (_) { showToast('error','Failed to load sources'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditing(null); setForm({ name:'',domain:'',emailPattern:'',icon:'📧',color:'#6B7280',isActive:true }); setShowModal(true); };
  const openEdit = (s) => { setEditing(s); setForm({ name:s.name,domain:s.domain,emailPattern:s.emailPattern,icon:s.icon,color:s.color,isActive:s.isActive }); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await axios.put(`${API}/api/email-sources/${editing.id}`, form, { headers: h }); showToast('success','Updated'); }
      else { await axios.post(`${API}/api/email-sources`, form, { headers: h }); showToast('success','Added'); }
      setShowModal(false); fetchAll();
    } catch (_) { showToast('error','Failed to save'); }
    finally { setSaving(false); }
  };

  const toggle = async (id) => {
    try { await axios.patch(`${API}/api/email-sources/${id}/toggle`, {}, { headers: h }); showToast('success','Status updated'); fetchAll(); }
    catch (_) { showToast('error','Failed'); }
  };

  const del = async (id) => {
    if (!window.confirm('Delete this source?')) return;
    try { await axios.delete(`${API}/api/email-sources/${id}`, { headers: h }); showToast('success','Deleted'); fetchAll(); }
    catch (_) { showToast('error','Failed'); }
  };

  return (
    <div className="ap-section">
      <div className="ap-section-header"><span>{items.length} sources</span><button className="ap-btn ap-btn--primary" onClick={openAdd}>➕ Add Source</button></div>
      {loading ? <Spinner /> : (
        <div className="ap-src-grid">
          {items.length===0 && <Empty text="No email sources. Add one to get started." />}
          {items.map(s => (
            <div key={s.id} className="ap-src-card">
              <div className="ap-src-top">
                <div className="ap-src-icon" style={{ background:s.color+'20', color:s.color }}>{s.icon}</div>
                <div className="ap-src-info"><div className="ap-src-name">{s.name}</div><div className="ap-src-domain">{s.domain}</div></div>
                <span className={`ap-status ${s.isActive?'ap-status--on':'ap-status--off'}`}>{s.isActive?'Active':'Off'}</span>
              </div>
              <div className="ap-src-pattern">Pattern: <code>{s.emailPattern}</code></div>
              <div className="ap-src-actions">
                <button className="ap-btn-sm ap-btn-sm--blue" onClick={() => openEdit(s)}>✏️ Edit</button>
                <button className="ap-btn-sm ap-btn-sm--warn" onClick={() => toggle(s.id)}>{s.isActive?'⏸️ Disable':'▶️ Enable'}</button>
                <button className="ap-btn-sm ap-btn-sm--del" onClick={() => del(s.id)}>🗑️</button>
              </div>
            </div>
          ))}
        </div>
      )}
      {showModal && (
        <Modal title={editing?'Edit Source':'Add Source'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSave} className="ap-form">
            <FormGroup label="Name *"><input className="ap-input" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="e.g. LinkedIn" required /></FormGroup>
            <FormGroup label="Domain *"><input className="ap-input" value={form.domain} onChange={e=>setForm(f=>({...f,domain:e.target.value}))} placeholder="e.g. linkedin.com" required /></FormGroup>
            <FormGroup label="Email Pattern *"><input className="ap-input" value={form.emailPattern} onChange={e=>setForm(f=>({...f,emailPattern:e.target.value}))} placeholder="e.g. @linkedin.com" required /></FormGroup>
            <div className="ap-form-row2">
              <FormGroup label="Icon">
                <div className="ap-icon-grid">{ICON_OPTIONS.map(ic => <button key={ic} type="button" className={`ap-icon-btn ${form.icon===ic?'active':''}`} onClick={() => setForm(f=>({...f,icon:ic}))}>{ic}</button>)}</div>
              </FormGroup>
              <FormGroup label="Color"><input type="color" className="ap-color-input" value={form.color} onChange={e=>setForm(f=>({...f,color:e.target.value}))} /></FormGroup>
            </div>
            <label className="ap-checkbox-label"><input type="checkbox" checked={form.isActive} onChange={e=>setForm(f=>({...f,isActive:e.target.checked}))} /> Active</label>
            <ModalActions onCancel={() => setShowModal(false)} saving={saving} label={editing?'Update':'Create'} />
          </form>
        </Modal>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   INTERVIEW Q&A TAB
═══════════════════════════════════════════════════════════ */
function QuestionsTab({ token, showToast }) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ jobRole:'', roundType:'TECHNICAL', difficulty:'MEDIUM', question:'', answer:'' });
  const [saving, setSaving] = useState(false);
  const [confirmDel, setConfirmDel] = useState(null);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterRound, setFilterRound] = useState('');
  const [filterDiff, setFilterDiff] = useState('');
  const [roles, setRoles] = useState([]);
  const h = { Authorization: `Bearer ${token}` };

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const r = await axios.get(`${API}/api/interview/questions/all`, { headers: h });
      setQuestions(r.data);
      setRoles([...new Set(r.data.map(q => q.jobRole))].sort());
    } catch (_) { showToast('error','Failed to load questions'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditing(null); setForm({ jobRole:'', roundType:'TECHNICAL', difficulty:'MEDIUM', question:'', answer:'' }); setShowModal(true); };
  const openEdit = (q) => { setEditing(q); setForm({ jobRole:q.jobRole, roundType:q.roundType||'TECHNICAL', difficulty:q.difficulty||'MEDIUM', question:q.question, answer:q.answer||'' }); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault(); if (!form.jobRole.trim()||!form.question.trim()) return; setSaving(true);
    try {
      if (editing) { await axios.put(`${API}/api/interview/questions/${editing.id}`, form, { headers: h }); showToast('success','Updated'); }
      else { await axios.post(`${API}/api/interview/questions`, form, { headers: h }); showToast('success','Added'); }
      setShowModal(false); fetchAll();
    } catch (_) { showToast('error','Failed to save'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try { await axios.delete(`${API}/api/interview/questions/${id}`, { headers: h }); showToast('success','Deleted'); setConfirmDel(null); fetchAll(); }
    catch (_) { showToast('error','Failed'); }
  };

  const filtered = questions.filter(q =>
    (!search || q.question.toLowerCase().includes(search.toLowerCase()) || q.jobRole.toLowerCase().includes(search.toLowerCase()) || (q.answer||'').toLowerCase().includes(search.toLowerCase())) &&
    (!filterRole || q.jobRole===filterRole) && (!filterRound || q.roundType===filterRound) && (!filterDiff || q.difficulty===filterDiff)
  );

  return (
    <div className="ap-section">
      <div className="ap-section-header"><span>{questions.length} questions</span><button className="ap-btn ap-btn--primary" onClick={openAdd}>➕ Add Question</button></div>
      <div className="ap-filters">
        <input className="ap-search" placeholder="🔍 Search..." value={search} onChange={e=>setSearch(e.target.value)} />
        <select className="ap-select" value={filterRole} onChange={e=>setFilterRole(e.target.value)}><option value="">All Roles</option>{roles.map(r=><option key={r} value={r}>{r}</option>)}</select>
        <select className="ap-select" value={filterRound} onChange={e=>setFilterRound(e.target.value)}><option value="">All Rounds</option>{ROUND_OPTIONS.map(r=><option key={r.value} value={r.value}>{r.icon} {r.label}</option>)}</select>
        <select className="ap-select" value={filterDiff} onChange={e=>setFilterDiff(e.target.value)}><option value="">All Difficulties</option>{DIFF_OPTIONS.map(d=><option key={d} value={d}>{d}</option>)}</select>
        {(search||filterRole||filterRound||filterDiff) && <button className="ap-clear" onClick={() => { setSearch('');setFilterRole('');setFilterRound('');setFilterDiff(''); }}>✕ Clear</button>}
      </div>
      {loading ? <Spinner /> : filtered.length===0 ? <Empty text="No questions found." /> : (
        <div className="ap-table-wrap">
          <table className="ap-table">
            <thead><tr><th>#</th><th>Role</th><th>Round</th><th>Diff</th><th>Question</th><th>Answer</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map((q,i) => {
                const round = ROUND_OPTIONS.find(r=>r.value===q.roundType);
                const diff = DIFF_STYLE[q.difficulty]||DIFF_STYLE.MEDIUM;
                return (
                  <tr key={q.id}>
                    <td className="ap-td-num">{i+1}</td>
                    <td><span className="ap-role-badge">{q.jobRole}</span></td>
                    <td><span className="ap-round-badge">{round?.icon} {round?.label||q.roundType}</span></td>
                    <td><span className="ap-diff-badge" style={diff}>{q.difficulty}</span></td>
                    <td className="ap-td-q"><span className="ap-clamp">{q.question}</span></td>
                    <td className="ap-td-a"><span className="ap-clamp ap-clamp--sm">{q.answer||'—'}</span></td>
                    <td><div className="ap-row-actions"><button className="ap-btn-sm ap-btn-sm--blue" onClick={() => openEdit(q)}>✏️</button><button className="ap-btn-sm ap-btn-sm--del" onClick={() => setConfirmDel(q)}>🗑️</button></div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {showModal && (
        <Modal title={editing?'✏️ Edit Question':'➕ Add Question'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSave} className="ap-form">
            <div className="ap-form-row3">
              <FormGroup label="Job Role *">
                <input className="ap-input" value={form.jobRole} onChange={e=>setForm(f=>({...f,jobRole:e.target.value}))} placeholder="e.g. Software Engineer" required list="ap-roles" />
                <datalist id="ap-roles">{roles.map(r=><option key={r} value={r}/>)}<option value="All Roles"/></datalist>
              </FormGroup>
              <FormGroup label="Round *"><select className="ap-input" value={form.roundType} onChange={e=>setForm(f=>({...f,roundType:e.target.value}))}>{ROUND_OPTIONS.map(r=><option key={r.value} value={r.value}>{r.icon} {r.label}</option>)}</select></FormGroup>
              <FormGroup label="Difficulty *"><select className="ap-input" value={form.difficulty} onChange={e=>setForm(f=>({...f,difficulty:e.target.value}))}>{DIFF_OPTIONS.map(d=><option key={d} value={d}>{d}</option>)}</select></FormGroup>
            </div>
            <FormGroup label="Question *"><textarea className="ap-textarea" rows={3} value={form.question} onChange={e=>setForm(f=>({...f,question:e.target.value}))} placeholder="Enter the interview question..." required /></FormGroup>
            <FormGroup label="Model Answer"><textarea className="ap-textarea" rows={5} value={form.answer} onChange={e=>setForm(f=>({...f,answer:e.target.value}))} placeholder="Enter the model answer..." /></FormGroup>
            <ModalActions onCancel={() => setShowModal(false)} saving={saving} label={editing?'Update':'Add Question'} />
          </form>
        </Modal>
      )}
      {confirmDel && (
        <Modal title="Delete Question?" onClose={() => setConfirmDel(null)} small>
          <p className="ap-confirm-text">"{confirmDel.question.substring(0,100)}..."</p>
          <div className="ap-confirm-actions"><button className="ap-btn ap-btn--ghost" onClick={() => setConfirmDel(null)}>Cancel</button><button className="ap-btn ap-btn--danger" onClick={() => handleDelete(confirmDel.id)}>Delete</button></div>
        </Modal>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   ATS CONFIG TAB  (Job Roles + Keywords + Action Verbs + Config)
═══════════════════════════════════════════════════════════ */
function AtsTab({ token, showToast }) {
  const [subTab, setSubTab] = useState('roles');
  const h = { Authorization: `Bearer ${token}` };

  return (
    <div className="ap-section">
      <div className="ap-sub-tabs">
        {[['roles','🎯 Job Roles'],['keywords','🔑 Keywords'],['verbs','⚡ Action Verbs'],['config','⚙️ ATS Config']].map(([k,l]) => (
          <button key={k} className={`ap-sub-tab ${subTab===k?'active':''}`} onClick={() => setSubTab(k)}>{l}</button>
        ))}
      </div>
      {subTab==='roles'    && <JobRolesSection    token={token} showToast={showToast} h={h} />}
      {subTab==='keywords' && <KeywordsSection    token={token} showToast={showToast} h={h} />}
      {subTab==='verbs'    && <ActionVerbsSection token={token} showToast={showToast} h={h} />}
      {subTab==='config'   && <AtsConfigSection   token={token} showToast={showToast} h={h} />}
    </div>
  );
}

function JobRolesSection({ showToast, h }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title:'', description:'', isActive:true });
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchAll(); }, []);
  const fetchAll = async () => { setLoading(true); try { const r = await axios.get(`${API}/api/admin/ats/job-roles`, { headers: h }); setItems(r.data); } catch (_) { showToast('error','Failed'); } finally { setLoading(false); } };
  const openAdd = () => { setEditing(null); setForm({ title:'',description:'',isActive:true }); setShowModal(true); };
  const openEdit = (x) => { setEditing(x); setForm({ title:x.title||'',description:x.description||'',isActive:x.isActive!==false }); setShowModal(true); };
  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await axios.put(`${API}/api/admin/ats/job-roles/${editing.id}`, form, { headers: h }); showToast('success','Updated'); }
      else { await axios.post(`${API}/api/admin/ats/job-roles`, form, { headers: h }); showToast('success','Added'); }
      setShowModal(false); fetchAll();
    } catch (_) { showToast('error','Failed'); } finally { setSaving(false); }
  };
  const del = async (id) => { if (!window.confirm('Delete this job role and all its keywords?')) return; try { await axios.delete(`${API}/api/admin/ats/job-roles/${id}`, { headers: h }); showToast('success','Deleted'); fetchAll(); } catch (_) { showToast('error','Failed'); } };

  return (
    <>
      <div className="ap-section-header"><span>{items.length} job roles</span><button className="ap-btn ap-btn--primary" onClick={openAdd}>➕ Add Role</button></div>
      {loading ? <Spinner /> : (
        <div className="ap-table-wrap">
          <table className="ap-table">
            <thead><tr><th>#</th><th>Title</th><th>Description</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {items.length===0 ? <tr><td colSpan={5}><Empty text="No job roles" /></td></tr> :
                items.map((x,i) => (
                  <tr key={x.id}>
                    <td className="ap-td-num">{i+1}</td>
                    <td><strong>{x.title}</strong></td>
                    <td className="ap-td-sm"><span className="ap-clamp">{x.description||'—'}</span></td>
                    <td><span className={`ap-status ${x.isActive?'ap-status--on':'ap-status--off'}`}>{x.isActive?'Active':'Off'}</span></td>
                    <td><div className="ap-row-actions"><button className="ap-btn-sm ap-btn-sm--blue" onClick={() => openEdit(x)}>✏️</button><button className="ap-btn-sm ap-btn-sm--del" onClick={() => del(x.id)}>🗑️</button></div></td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      )}
      {showModal && (
        <Modal title={editing?'Edit Job Role':'Add Job Role'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSave} className="ap-form">
            <FormGroup label="Title *"><input className="ap-input" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} required /></FormGroup>
            <FormGroup label="Description"><textarea className="ap-textarea" rows={3} value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} /></FormGroup>
            <label className="ap-checkbox-label"><input type="checkbox" checked={form.isActive} onChange={e=>setForm(f=>({...f,isActive:e.target.checked}))} /> Active</label>
            <ModalActions onCancel={() => setShowModal(false)} saving={saving} label={editing?'Update':'Create'} />
          </form>
        </Modal>
      )}
    </>
  );
}

function KeywordsSection({ showToast, h }) {
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState('');
  const [keywords, setKeywords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ keyword:'', category:'Core Languages', priorityLevel:1, isActive:true });
  const [saving, setSaving] = useState(false);

  useEffect(() => { axios.get(`${API}/api/admin/ats/job-roles`, { headers: h }).then(r => setRoles(r.data)).catch(() => {}); }, []);
  useEffect(() => { if (selectedRole) fetchKeywords(); }, [selectedRole]);

  const fetchKeywords = async () => { setLoading(true); try { const r = await axios.get(`${API}/api/admin/ats/job-roles/${selectedRole}/keywords`, { headers: h }); setKeywords(r.data); } catch (_) { showToast('error','Failed'); } finally { setLoading(false); } };
  const openAdd = () => { setEditing(null); setForm({ keyword:'',category:'Core Languages',priorityLevel:1,isActive:true }); setShowModal(true); };
  const openEdit = (x) => { setEditing(x); setForm({ keyword:x.keyword,category:x.category,priorityLevel:x.priorityLevel,isActive:x.isActive!==false }); setShowModal(true); };
  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await axios.put(`${API}/api/admin/ats/keywords/${editing.id}`, form, { headers: h }); showToast('success','Updated'); }
      else { await axios.post(`${API}/api/admin/ats/job-roles/${selectedRole}/keywords`, form, { headers: h }); showToast('success','Added'); }
      setShowModal(false); fetchKeywords();
    } catch (_) { showToast('error','Failed'); } finally { setSaving(false); }
  };
  const del = async (id) => { try { await axios.delete(`${API}/api/admin/ats/keywords/${id}`, { headers: h }); showToast('success','Deleted'); fetchKeywords(); } catch (_) { showToast('error','Failed'); } };

  const CATS = ['Core Languages','Frameworks','Databases','Cloud & DevOps','Tools','Soft Skills','Other'];
  const PRIO = { 1:'🔴 Critical', 2:'🟡 Important', 3:'🟢 Nice to have' };

  return (
    <>
      <div className="ap-section-header">
        <select className="ap-select" value={selectedRole} onChange={e=>setSelectedRole(e.target.value)}>
          <option value="">Select a Job Role</option>
          {roles.map(r=><option key={r.id} value={r.id}>{r.title}</option>)}
        </select>
        {selectedRole && <button className="ap-btn ap-btn--primary" onClick={openAdd}>➕ Add Keyword</button>}
      </div>
      {!selectedRole ? <Empty text="Select a job role to manage its keywords" /> :
        loading ? <Spinner /> : (
          <div className="ap-table-wrap">
            <table className="ap-table">
              <thead><tr><th>#</th><th>Keyword</th><th>Category</th><th>Priority</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {keywords.length===0 ? <tr><td colSpan={6}><Empty text="No keywords for this role" /></td></tr> :
                  keywords.map((x,i) => (
                    <tr key={x.id}>
                      <td className="ap-td-num">{i+1}</td>
                      <td><strong>{x.keyword}</strong></td>
                      <td className="ap-td-sm">{x.category}</td>
                      <td className="ap-td-sm">{PRIO[x.priorityLevel]||x.priorityLevel}</td>
                      <td><span className={`ap-status ${x.isActive?'ap-status--on':'ap-status--off'}`}>{x.isActive?'Active':'Off'}</span></td>
                      <td><div className="ap-row-actions"><button className="ap-btn-sm ap-btn-sm--blue" onClick={() => openEdit(x)}>✏️</button><button className="ap-btn-sm ap-btn-sm--del" onClick={() => del(x.id)}>🗑️</button></div></td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          </div>
        )
      }
      {showModal && (
        <Modal title={editing?'Edit Keyword':'Add Keyword'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSave} className="ap-form">
            <FormGroup label="Keyword *"><input className="ap-input" value={form.keyword} onChange={e=>setForm(f=>({...f,keyword:e.target.value}))} required /></FormGroup>
            <div className="ap-form-row2">
              <FormGroup label="Category"><select className="ap-input" value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}>{CATS.map(c=><option key={c} value={c}>{c}</option>)}</select></FormGroup>
              <FormGroup label="Priority"><select className="ap-input" value={form.priorityLevel} onChange={e=>setForm(f=>({...f,priorityLevel:+e.target.value}))}>{Object.entries(PRIO).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></FormGroup>
            </div>
            <label className="ap-checkbox-label"><input type="checkbox" checked={form.isActive} onChange={e=>setForm(f=>({...f,isActive:e.target.checked}))} /> Active</label>
            <ModalActions onCancel={() => setShowModal(false)} saving={saving} label={editing?'Update':'Add'} />
          </form>
        </Modal>
      )}
    </>
  );
}

function ActionVerbsSection({ showToast, h }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ verb:'', impactLevel:'HIGH', impactScore:1.0, isActive:true });
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchAll(); }, []);
  const fetchAll = async () => { setLoading(true); try { const r = await axios.get(`${API}/api/admin/ats/action-verbs`, { headers: h }); setItems(r.data); } catch (_) { showToast('error','Failed'); } finally { setLoading(false); } };
  const openAdd = () => { setEditing(null); setForm({ verb:'',impactLevel:'HIGH',impactScore:1.0,isActive:true }); setShowModal(true); };
  const openEdit = (x) => { setEditing(x); setForm({ verb:x.verb,impactLevel:x.impactLevel,impactScore:x.impactScore,isActive:x.isActive!==false }); setShowModal(true); };
  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await axios.put(`${API}/api/admin/ats/action-verbs/${editing.id}`, form, { headers: h }); showToast('success','Updated'); }
      else { await axios.post(`${API}/api/admin/ats/action-verbs`, form, { headers: h }); showToast('success','Added'); }
      setShowModal(false); fetchAll();
    } catch (_) { showToast('error','Failed'); } finally { setSaving(false); }
  };
  const del = async (id) => { try { await axios.delete(`${API}/api/admin/ats/action-verbs/${id}`, { headers: h }); showToast('success','Deleted'); fetchAll(); } catch (_) { showToast('error','Failed'); } };

  const IMPACT_STYLE = { HIGH:{ background:'#fee2e2',color:'#991b1b' }, MEDIUM:{ background:'#fef3c7',color:'#92400e' }, LOW:{ background:'#d1fae5',color:'#065f46' } };

  return (
    <>
      <div className="ap-section-header"><span>{items.length} action verbs</span><button className="ap-btn ap-btn--primary" onClick={openAdd}>➕ Add Verb</button></div>
      {loading ? <Spinner /> : (
        <div className="ap-table-wrap">
          <table className="ap-table">
            <thead><tr><th>#</th><th>Verb</th><th>Impact Level</th><th>Score</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {items.length===0 ? <tr><td colSpan={6}><Empty text="No action verbs" /></td></tr> :
                items.map((x,i) => (
                  <tr key={x.id}>
                    <td className="ap-td-num">{i+1}</td>
                    <td><strong>{x.verb}</strong></td>
                    <td><span className="ap-diff-badge" style={IMPACT_STYLE[x.impactLevel]||IMPACT_STYLE.MEDIUM}>{x.impactLevel}</span></td>
                    <td className="ap-td-sm">{x.impactScore}</td>
                    <td><span className={`ap-status ${x.isActive?'ap-status--on':'ap-status--off'}`}>{x.isActive?'Active':'Off'}</span></td>
                    <td><div className="ap-row-actions"><button className="ap-btn-sm ap-btn-sm--blue" onClick={() => openEdit(x)}>✏️</button><button className="ap-btn-sm ap-btn-sm--del" onClick={() => del(x.id)}>🗑️</button></div></td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      )}
      {showModal && (
        <Modal title={editing?'Edit Verb':'Add Action Verb'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSave} className="ap-form">
            <FormGroup label="Verb *"><input className="ap-input" value={form.verb} onChange={e=>setForm(f=>({...f,verb:e.target.value}))} placeholder="e.g. Developed, Led, Optimized" required /></FormGroup>
            <div className="ap-form-row2">
              <FormGroup label="Impact Level"><select className="ap-input" value={form.impactLevel} onChange={e=>setForm(f=>({...f,impactLevel:e.target.value}))}><option value="HIGH">HIGH</option><option value="MEDIUM">MEDIUM</option><option value="LOW">LOW</option></select></FormGroup>
              <FormGroup label="Impact Score"><input className="ap-input" type="number" step="0.1" min="0" max="1" value={form.impactScore} onChange={e=>setForm(f=>({...f,impactScore:+e.target.value}))} /></FormGroup>
            </div>
            <label className="ap-checkbox-label"><input type="checkbox" checked={form.isActive} onChange={e=>setForm(f=>({...f,isActive:e.target.checked}))} /> Active</label>
            <ModalActions onCancel={() => setShowModal(false)} saving={saving} label={editing?'Update':'Add'} />
          </form>
        </Modal>
      )}
    </>
  );
}

function AtsConfigSection({ showToast, h }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ configKey:'', configValue:'', description:'', valueType:'STRING', isActive:true });
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchAll(); }, []);
  const fetchAll = async () => { setLoading(true); try { const r = await axios.get(`${API}/api/admin/ats/config`, { headers: h }); setItems(r.data); } catch (_) { showToast('error','Failed'); } finally { setLoading(false); } };
  const openAdd = () => { setEditing(null); setForm({ configKey:'',configValue:'',description:'',valueType:'STRING',isActive:true }); setShowModal(true); };
  const openEdit = (x) => { setEditing(x); setForm({ configKey:x.configKey,configValue:x.configValue||'',description:x.description||'',valueType:x.valueType||'STRING',isActive:x.isActive!==false }); setShowModal(true); };
  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await axios.put(`${API}/api/admin/ats/config/${editing.id}`, form, { headers: h }); showToast('success','Updated'); }
      else { await axios.post(`${API}/api/admin/ats/config`, form, { headers: h }); showToast('success','Added'); }
      setShowModal(false); fetchAll();
    } catch (_) { showToast('error','Failed'); } finally { setSaving(false); }
  };
  const del = async (id) => { try { await axios.delete(`${API}/api/admin/ats/config/${id}`, { headers: h }); showToast('success','Deleted'); fetchAll(); } catch (_) { showToast('error','Failed'); } };

  return (
    <>
      <div className="ap-section-header"><span>{items.length} configurations</span><button className="ap-btn ap-btn--primary" onClick={openAdd}>➕ Add Config</button></div>
      {loading ? <Spinner /> : (
        <div className="ap-table-wrap">
          <table className="ap-table">
            <thead><tr><th>#</th><th>Key</th><th>Value</th><th>Type</th><th>Description</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {items.length===0 ? <tr><td colSpan={7}><Empty text="No configurations" /></td></tr> :
                items.map((x,i) => (
                  <tr key={x.id}>
                    <td className="ap-td-num">{i+1}</td>
                    <td><code className="ap-code">{x.configKey}</code></td>
                    <td className="ap-td-sm"><span className="ap-clamp">{x.configValue||'—'}</span></td>
                    <td><span className="ap-round-badge">{x.valueType}</span></td>
                    <td className="ap-td-sm"><span className="ap-clamp">{x.description||'—'}</span></td>
                    <td><span className={`ap-status ${x.isActive?'ap-status--on':'ap-status--off'}`}>{x.isActive?'Active':'Off'}</span></td>
                    <td><div className="ap-row-actions"><button className="ap-btn-sm ap-btn-sm--blue" onClick={() => openEdit(x)}>✏️</button><button className="ap-btn-sm ap-btn-sm--del" onClick={() => del(x.id)}>🗑️</button></div></td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      )}
      {showModal && (
        <Modal title={editing?'Edit Config':'Add Config'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSave} className="ap-form">
            <div className="ap-form-row2">
              <FormGroup label="Config Key *"><input className="ap-input" value={form.configKey} onChange={e=>setForm(f=>({...f,configKey:e.target.value}))} placeholder="e.g. ats.score.threshold" required /></FormGroup>
              <FormGroup label="Value Type"><select className="ap-input" value={form.valueType} onChange={e=>setForm(f=>({...f,valueType:e.target.value}))}>{['STRING','INTEGER','DOUBLE','BOOLEAN','JSON'].map(t=><option key={t} value={t}>{t}</option>)}</select></FormGroup>
            </div>
            <FormGroup label="Value"><input className="ap-input" value={form.configValue} onChange={e=>setForm(f=>({...f,configValue:e.target.value}))} /></FormGroup>
            <FormGroup label="Description"><textarea className="ap-textarea" rows={2} value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} /></FormGroup>
            <label className="ap-checkbox-label"><input type="checkbox" checked={form.isActive} onChange={e=>setForm(f=>({...f,isActive:e.target.checked}))} /> Active</label>
            <ModalActions onCancel={() => setShowModal(false)} saving={saving} label={editing?'Update':'Create'} />
          </form>
        </Modal>
      )}
    </>
  );
}

/* ═══════════════════════════════════════════════════════════
   SHARED MICRO-COMPONENTS
═══════════════════════════════════════════════════════════ */
function Spinner() { return <div className="ap-loading"><div className="ap-spinner" /> Loading...</div>; }
function Empty({ text }) { return <div className="ap-empty"><span>📭</span><p>{text}</p></div>; }
function Modal({ title, onClose, children, small }) {
  return (
    <div className="ap-overlay" onClick={onClose}>
      <div className={`ap-modal ${small?'ap-modal--sm':''}`} onClick={e=>e.stopPropagation()}>
        <div className="ap-modal-head"><h2>{title}</h2><button className="ap-modal-close" onClick={onClose}>✕</button></div>
        <div className="ap-modal-body">{children}</div>
      </div>
    </div>
  );
}
function FormGroup({ label, children }) {
  return <div className="ap-form-group"><label className="ap-form-label">{label}</label>{children}</div>;
}
function ModalActions({ onCancel, saving, label }) {
  return (
    <div className="ap-modal-actions">
      <button type="button" className="ap-btn ap-btn--ghost" onClick={onCancel}>Cancel</button>
      <button type="submit" className="ap-btn ap-btn--primary" disabled={saving}>{saving?'⟳ Saving...':label}</button>
    </div>
  );
}
