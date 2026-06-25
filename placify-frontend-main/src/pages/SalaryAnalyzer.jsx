import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { API_BASE_URL as API } from '../api/config';
import './SalaryAnalyzer.css';

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
const fmtN = (n) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n);

const PRESETS = [
  { label: '₹5 LPA',  value: 500000 },
  { label: '₹8 LPA',  value: 800000 },
  { label: '₹12 LPA', value: 1200000 },
  { label: '₹18 LPA', value: 1800000 },
  { label: '₹25 LPA', value: 2500000 },
  { label: '₹40 LPA', value: 4000000 },
];

export default function SalaryAnalyzer() {
  const [ctc, setCtc] = useState('');
  const [city, setCity] = useState('metro');
  const [regime, setRegime] = useState('new');
  const [pfOptOut, setPfOptOut] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { token } = useAuth();

  const handleDecode = async () => {
    const val = parseFloat(ctc.replace(/,/g, ''));
    if (!val || val < 100000) { setError('Please enter a valid CTC (minimum ₹1 LPA)'); return; }
    if (val > 100000000) { setError('CTC seems too high. Please check the value.'); return; }
    setError('');
    setLoading(true);
    try {
      const res = await axios.post(`${API}/api/salary/decode`,
        { totalCtc: val, city, taxRegime: regime, pfOptOut },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setResult(res.data);
    } catch (e) {
      setError('Failed to calculate. Please try again.');
    } finally { setLoading(false); }
  };

  const handlePreset = (v) => { setCtc(v.toString()); setResult(null); };

  return (
    <div className="sa-root">
      {/* Header */}
      <div className="sa-header">
        <div className="sa-header-icon">🧮</div>
        <div>
          <h1 className="sa-title">CTC Decoder</h1>
          <p className="sa-sub">Decode your CTC into take-home salary, taxes, and every component — with real Indian tax slabs.</p>
        </div>
      </div>

      {/* Input Card */}
      <div className="sa-input-card">
        {/* Presets */}
        <div className="sa-presets">
          {PRESETS.map(p => (
            <button key={p.value} className={`sa-preset ${ctc == p.value ? 'active' : ''}`} onClick={() => handlePreset(p.value)}>
              {p.label}
            </button>
          ))}
        </div>

        {/* CTC Input */}
        <div className="sa-ctc-row">
          <div className="sa-ctc-input-wrap">
            <span className="sa-rupee">₹</span>
            <input
              className="sa-ctc-input"
              type="number"
              placeholder="Enter annual CTC"
              value={ctc}
              onChange={e => { setCtc(e.target.value); setResult(null); }}
              onKeyDown={e => e.key === 'Enter' && handleDecode()}
            />
            <span className="sa-lpa">{ctc && !isNaN(ctc) ? `${(ctc/100000).toFixed(1)} LPA` : 'LPA'}</span>
          </div>
        </div>

        {/* Options */}
        <div className="sa-options">
          <div className="sa-option-group">
            <label className="sa-option-label">City Type</label>
            <div className="sa-toggle-group">
              <button className={`sa-toggle ${city === 'metro' ? 'active' : ''}`} onClick={() => setCity('metro')}>🏙️ Metro</button>
              <button className={`sa-toggle ${city === 'nonmetro' ? 'active' : ''}`} onClick={() => setCity('nonmetro')}>🏘️ Non-Metro</button>
            </div>
          </div>

          <div className="sa-option-group">
            <label className="sa-option-label">Tax Regime</label>
            <div className="sa-toggle-group">
              <button className={`sa-toggle ${regime === 'new' ? 'active' : ''}`} onClick={() => setRegime('new')}>New (2024-25)</button>
              <button className={`sa-toggle ${regime === 'old' ? 'active' : ''}`} onClick={() => setRegime('old')}>Old Regime</button>
            </div>
          </div>

          <div className="sa-option-group">
            <label className="sa-option-label">PF</label>
            <div className="sa-toggle-group">
              <button className={`sa-toggle ${!pfOptOut ? 'active' : ''}`} onClick={() => setPfOptOut(false)}>Include PF</button>
              <button className={`sa-toggle ${pfOptOut ? 'active' : ''}`} onClick={() => setPfOptOut(true)}>Opt Out</button>
            </div>
          </div>
        </div>

        {error && <div className="sa-error">{error}</div>}

        <button className="sa-decode-btn" onClick={handleDecode} disabled={loading || !ctc}>
          {loading ? <><span className="sa-spin">⟳</span> Calculating...</> : '⚡ Decode CTC'}
        </button>
      </div>

      {/* Results */}
      {result && <SalaryResult result={result} />}
    </div>
  );
}

function SalaryResult({ result: r }) {
  const [activeTab, setActiveTab] = useState('breakdown');

  return (
    <div className="sa-result">
      {/* Hero numbers */}
      <div className="sa-hero-row">
        <div className="sa-hero-card sa-hero-card--green">
          <div className="sa-hero-label">Monthly In-Hand</div>
          <div className="sa-hero-val">{fmt(r.monthlyInHand)}</div>
          <div className="sa-hero-sub">{fmt(r.annualInHand)} / year</div>
        </div>
        <div className="sa-hero-card sa-hero-card--blue">
          <div className="sa-hero-label">Gross Monthly</div>
          <div className="sa-hero-val">{fmt(r.grossMonthly)}</div>
          <div className="sa-hero-sub">{fmt(r.grossAnnual)} / year</div>
        </div>
        <div className="sa-hero-card sa-hero-card--red">
          <div className="sa-hero-label">Total Tax (Annual)</div>
          <div className="sa-hero-val">{fmt(r.totalTax)}</div>
          <div className="sa-hero-sub">{r.effectiveTaxRate}% effective rate</div>
        </div>
        <div className="sa-hero-card sa-hero-card--purple">
          <div className="sa-hero-label">Taxable Income</div>
          <div className="sa-hero-val">{fmt(r.taxableIncome)}</div>
          <div className="sa-hero-sub">{r.taxRegime === 'new' ? 'New Regime' : 'Old Regime'}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="sa-tabs">
        {[['breakdown','📊 Breakdown'],['monthly','📅 Monthly'],['tax','🧾 Tax Details'],['chart','🥧 Chart']].map(([k,l]) => (
          <button key={k} className={`sa-tab ${activeTab===k?'active':''}`} onClick={() => setActiveTab(k)}>{l}</button>
        ))}
      </div>

      {activeTab === 'breakdown' && <BreakdownTab r={r} />}
      {activeTab === 'monthly'   && <MonthlyTab   r={r} />}
      {activeTab === 'tax'       && <TaxTab        r={r} />}
      {activeTab === 'chart'     && <ChartTab      r={r} />}
    </div>
  );
}

function BreakdownTab({ r }) {
  const rows = [
    { label: 'Basic Salary',       val: r.basic,          note: '40% of CTC',          color: '#7c3aed' },
    { label: 'HRA',                val: r.hra,            note: '50% of Basic',         color: '#3b82f6' },
    { label: 'Variable Pay',       val: r.variablePay,    note: '10% of CTC',           color: '#f59e0b' },
    { label: 'Other Allowances',   val: r.otherAllowances,note: 'Special / LTA / etc.', color: '#06b6d4' },
    { label: 'Group Insurance',    val: r.insurance,      note: 'Employer paid',        color: '#10b981' },
    { label: 'Gratuity',           val: r.gratuity,       note: '4.81% of Basic',       color: '#8b5cf6' },
    { label: 'PF (Employer)',      val: r.pfEmployer,     note: '12% of Basic (capped)',color: '#ec4899' },
  ];
  return (
    <div className="sa-section">
      <h3 className="sa-section-title">Annual CTC Components</h3>
      <div className="sa-breakdown-table">
        {rows.map(row => (
          <div key={row.label} className="sa-brow">
            <div className="sa-brow-left">
              <span className="sa-brow-dot" style={{ background: row.color }} />
              <span className="sa-brow-label">{row.label}</span>
              <span className="sa-brow-note">{row.note}</span>
            </div>
            <div className="sa-brow-right">
              <span className="sa-brow-val">{fmt(row.val)}</span>
              <span className="sa-brow-pct">{((row.val / r.ctc) * 100).toFixed(1)}%</span>
            </div>
          </div>
        ))}
        <div className="sa-brow sa-brow--total">
          <div className="sa-brow-left"><span className="sa-brow-label">Total CTC</span></div>
          <div className="sa-brow-right"><span className="sa-brow-val">{fmt(r.ctc)}</span></div>
        </div>
      </div>
    </div>
  );
}

function MonthlyTab({ r }) {
  const gross = r.grossMonthly;
  const deductions = [
    { label: 'Income Tax (TDS)',   val: r.monthlyTax,       color: '#ef4444' },
    { label: 'PF (Employee)',      val: r.monthlyPf,        color: '#f59e0b' },
    { label: 'Group Insurance',    val: r.monthlyInsurance, color: '#3b82f6' },
    { label: 'Professional Tax',   val: r.professionalTax,  color: '#8b5cf6' },
  ];
  const totalDed = deductions.reduce((s, d) => s + d.val, 0);

  return (
    <div className="sa-section">
      <h3 className="sa-section-title">Monthly Salary Slip</h3>
      <div className="sa-slip">
        <div className="sa-slip-section">
          <div className="sa-slip-head">Earnings</div>
          <div className="sa-slip-row"><span>Basic Salary</span><span>{fmt(r.basic / 12)}</span></div>
          <div className="sa-slip-row"><span>HRA</span><span>{fmt(r.hra / 12)}</span></div>
          <div className="sa-slip-row"><span>Variable Pay</span><span>{fmt(r.variablePay / 12)}</span></div>
          <div className="sa-slip-row"><span>Other Allowances</span><span>{fmt(r.otherAllowances / 12)}</span></div>
          <div className="sa-slip-row sa-slip-row--sub"><span>Gross Earnings</span><span>{fmt(gross)}</span></div>
        </div>

        <div className="sa-slip-section">
          <div className="sa-slip-head">Deductions</div>
          {deductions.map(d => (
            <div key={d.label} className="sa-slip-row">
              <span style={{ color: d.color }}>{d.label}</span>
              <span style={{ color: d.color }}>- {fmt(d.val)}</span>
            </div>
          ))}
          <div className="sa-slip-row sa-slip-row--sub"><span>Total Deductions</span><span>- {fmt(totalDed)}</span></div>
        </div>

        <div className="sa-slip-inhand">
          <span>Net Take-Home</span>
          <span>{fmt(r.monthlyInHand)}</span>
        </div>
      </div>

      {/* Comparison bar */}
      <div className="sa-compare">
        <div className="sa-compare-label">
          <span>Take-Home</span>
          <span className="sa-compare-pct">{((r.monthlyInHand / gross) * 100).toFixed(0)}%</span>
        </div>
        <div className="sa-compare-bar">
          <div className="sa-compare-fill sa-compare-fill--green" style={{ width: `${(r.monthlyInHand / gross) * 100}%` }} />
          <div className="sa-compare-fill sa-compare-fill--red" style={{ width: `${(totalDed / gross) * 100}%` }} />
        </div>
        <div className="sa-compare-legend">
          <span className="sa-legend-dot" style={{ background: '#10b981' }} /> Take-Home &nbsp;
          <span className="sa-legend-dot" style={{ background: '#ef4444' }} /> Deductions
        </div>
      </div>
    </div>
  );
}

function TaxTab({ r }) {
  const isNew = r.taxRegime === 'new';
  const slabs = isNew
    ? [
        { range: 'Up to ₹3L',       rate: '0%',  tax: 0 },
        { range: '₹3L – ₹7L',       rate: '5%',  tax: Math.min(Math.max(r.taxableIncome - 300000, 0), 400000) * 0.05 },
        { range: '₹7L – ₹10L',      rate: '10%', tax: Math.min(Math.max(r.taxableIncome - 700000, 0), 300000) * 0.10 },
        { range: '₹10L – ₹12L',     rate: '15%', tax: Math.min(Math.max(r.taxableIncome - 1000000, 0), 200000) * 0.15 },
        { range: '₹12L – ₹15L',     rate: '20%', tax: Math.min(Math.max(r.taxableIncome - 1200000, 0), 300000) * 0.20 },
        { range: 'Above ₹15L',      rate: '30%', tax: Math.max(r.taxableIncome - 1500000, 0) * 0.30 },
      ]
    : [
        { range: 'Up to ₹2.5L',     rate: '0%',  tax: 0 },
        { range: '₹2.5L – ₹5L',     rate: '5%',  tax: Math.min(Math.max(r.taxableIncome - 250000, 0), 250000) * 0.05 },
        { range: '₹5L – ₹10L',      rate: '20%', tax: Math.min(Math.max(r.taxableIncome - 500000, 0), 500000) * 0.20 },
        { range: 'Above ₹10L',      rate: '30%', tax: Math.max(r.taxableIncome - 1000000, 0) * 0.30 },
      ];

  return (
    <div className="sa-section">
      <h3 className="sa-section-title">Tax Calculation — {isNew ? 'New Regime (FY 2024-25)' : 'Old Regime'}</h3>

      <div className="sa-tax-summary">
        <div className="sa-tax-item"><span>Gross Annual Income</span><span>{fmt(r.grossAnnual)}</span></div>
        {isNew
          ? <div className="sa-tax-item"><span>Standard Deduction</span><span>- {fmt(75000)}</span></div>
          : <>
              <div className="sa-tax-item"><span>Standard Deduction</span><span>- {fmt(50000)}</span></div>
              <div className="sa-tax-item"><span>HRA Exemption</span><span>- {fmt(r.hraExemption)}</span></div>
              <div className="sa-tax-item"><span>PF (80C)</span><span>- {fmt(Math.min(r.pfEmployee, 150000))}</span></div>
            </>
        }
        <div className="sa-tax-item sa-tax-item--bold"><span>Taxable Income</span><span>{fmt(r.taxableIncome)}</span></div>
      </div>

      <h4 className="sa-slab-title">Tax Slabs Applied</h4>
      <div className="sa-slabs">
        {slabs.filter(s => s.tax > 0 || s.range.includes('Up to')).map(s => (
          <div key={s.range} className={`sa-slab ${s.tax > 0 ? 'sa-slab--active' : ''}`}>
            <span className="sa-slab-range">{s.range}</span>
            <span className="sa-slab-rate">{s.rate}</span>
            <span className="sa-slab-tax">{s.tax > 0 ? fmt(Math.round(s.tax)) : '—'}</span>
          </div>
        ))}
      </div>

      <div className="sa-tax-final">
        <div className="sa-tax-item"><span>Income Tax</span><span>{fmt(r.incomeTax)}</span></div>
        {r.surcharge > 0 && <div className="sa-tax-item"><span>Surcharge</span><span>{fmt(r.surcharge)}</span></div>}
        <div className="sa-tax-item"><span>Health & Education Cess (4%)</span><span>{fmt(r.cess)}</span></div>
        <div className="sa-tax-item sa-tax-item--total"><span>Total Tax Liability</span><span>{fmt(r.totalTax)}</span></div>
        <div className="sa-tax-item"><span>Effective Tax Rate</span><span className="sa-tax-rate">{r.effectiveTaxRate}%</span></div>
        <div className="sa-tax-item"><span>Monthly TDS</span><span>{fmt(r.monthlyTax)}</span></div>
      </div>
    </div>
  );
}

function ChartTab({ r }) {
  const segments = [
    { label: 'Take-Home',   pct: ((r.annualInHand / r.ctc) * 100).toFixed(1), color: '#10b981' },
    { label: 'Income Tax',  pct: ((r.totalTax / r.ctc) * 100).toFixed(1),     color: '#ef4444' },
    { label: 'PF (Both)',   pct: (((r.pfEmployee + r.pfEmployer) / r.ctc) * 100).toFixed(1), color: '#f59e0b' },
    { label: 'Insurance',   pct: ((r.insurance / r.ctc) * 100).toFixed(1),    color: '#3b82f6' },
    { label: 'Gratuity',    pct: ((r.gratuity / r.ctc) * 100).toFixed(1),     color: '#8b5cf6' },
    { label: 'Other',       pct: ((r.otherAllowances / r.ctc) * 100).toFixed(1), color: '#06b6d4' },
  ];

  // Build conic-gradient
  let cumulative = 0;
  const conicParts = segments.map(s => {
    const start = cumulative;
    cumulative += parseFloat(s.pct);
    return `${s.color} ${start}% ${cumulative}%`;
  });
  const conicGradient = `conic-gradient(${conicParts.join(', ')})`;

  return (
    <div className="sa-section">
      <h3 className="sa-section-title">CTC Distribution</h3>
      <div className="sa-chart-wrap">
        <div className="sa-donut" style={{ background: conicGradient }}>
          <div className="sa-donut-hole">
            <div className="sa-donut-val">{((r.annualInHand / r.ctc) * 100).toFixed(0)}%</div>
            <div className="sa-donut-sub">Take-Home</div>
          </div>
        </div>
        <div className="sa-legend">
          {segments.map(s => (
            <div key={s.label} className="sa-legend-item">
              <span className="sa-legend-dot" style={{ background: s.color }} />
              <span className="sa-legend-label">{s.label}</span>
              <span className="sa-legend-pct">{s.pct}%</span>
              <span className="sa-legend-amt">{fmt(r.ctc * s.pct / 100)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Insight cards */}
      <div className="sa-insights">
        <div className="sa-insight">
          <span className="sa-insight-icon">💡</span>
          <div>
            <div className="sa-insight-title">Tax Saving Tip</div>
            <div className="sa-insight-text">
              {r.taxRegime === 'new'
                ? 'Switch to Old Regime if you have HRA, 80C investments (PF, ELSS, LIC) and home loan interest exceeding ₹75,000.'
                : 'New Regime is simpler with lower rates. Compare both regimes to pick the best for your situation.'}
            </div>
          </div>
        </div>
        <div className="sa-insight">
          <span className="sa-insight-icon">📈</span>
          <div>
            <div className="sa-insight-title">PF Benefit</div>
            <div className="sa-insight-text">
              Your annual PF corpus: {fmt((r.pfEmployee + r.pfEmployer))} at 8.25% interest. After 5 years: ~{fmt((r.pfEmployee + r.pfEmployer) * 5 * 1.0825)}.
            </div>
          </div>
        </div>
        <div className="sa-insight">
          <span className="sa-insight-icon">🏠</span>
          <div>
            <div className="sa-insight-title">HRA Exemption</div>
            <div className="sa-insight-text">
              You can claim up to {fmt(r.hraExemption)} HRA exemption annually. Submit rent receipts to your employer to reduce TDS.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
