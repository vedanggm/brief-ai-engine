import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle, DollarSign, FileText, Gavel, Shield,
  CheckCircle, XCircle, ChevronDown, ChevronUp, Link,
  AlertCircle, TrendingUp, Zap, BarChart2,
} from 'lucide-react';

const containerV = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.07 } },
};
const cardV = {
  hidden: { opacity: 0, y: 18, filter: 'blur(3px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

const SEV = {
  HIGH:   { bg: 'rgba(192,57,43,0.07)',  border: 'rgba(192,57,43,0.28)', dot: '#C0392B', label: 'High',   cls: 'badge-high' },
  MEDIUM: { bg: 'rgba(197,160,89,0.07)', border: 'rgba(197,160,89,0.32)', dot: '#C5A059', label: 'Medium', cls: 'badge-medium' },
  LOW:    { bg: 'rgba(29,122,76,0.06)',  border: 'rgba(29,122,76,0.22)',  dot: '#1D7A4C', label: 'Low',    cls: 'badge-low' },
};

const QUALITY = {
  STRONG:   { color: '#1D7A4C', bg: 'rgba(29,122,76,0.08)',   border: 'rgba(29,122,76,0.22)' },
  STANDARD: { color: '#C5A059', bg: 'rgba(197,160,89,0.08)',  border: 'rgba(197,160,89,0.25)' },
  WEAK:     { color: '#C0392B', bg: 'rgba(192,57,43,0.07)',   border: 'rgba(192,57,43,0.25)' },
};

function scoreColor(s) {
  if (s >= 9) return '#1D7A4C';  // Green/Safe
  if (s >= 5) return '#C5A059';  // Yellow/Caution
  return '#C0392B';              // Red/Dangerous
}

/* ── Panel header ── */
function PanelHeader({ icon: Icon, label, accent, count, sub }) {
  return (
    <div className="flex items-center gap-3 px-5 py-4" style={{ borderBottom: '0.5px solid rgba(249,248,246,0.07)' }}>
      <div className="w-7 h-7 flex items-center justify-center rounded-[2px]"
        style={{ background: `${accent}14`, border: `0.5px solid ${accent}40` }}>
        <Icon size={13} style={{ color: accent }} />
      </div>
      <span className="text-xs tracking-widest uppercase flex-1"
        style={{ color: accent, fontFamily: 'Inter', fontWeight: 500, letterSpacing: '0.12em' }}>
        {label}
      </span>
      {sub && <span className="text-xs" style={{ color: '#6B6B6B', fontFamily: 'Inter' }}>{sub}</span>}
      {count !== undefined && (
        <span className="text-xs px-2 py-0.5 rounded-full"
          style={{ background: `${accent}18`, color: accent, fontFamily: 'Inter', border: `0.5px solid ${accent}35` }}>
          {count}
        </span>
      )}
    </div>
  );
}

/* ── Score ring ── */
function ScoreRing({ score }) {
  const r = 46; const circ = 2 * Math.PI * r;
  const color = scoreColor(score);
  return (
    <div className="relative" style={{ width: 112, height: 112 }}>
      <svg width="112" height="112" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="56" cy="56" r={r} fill="none" stroke="rgba(249,248,246,0.06)" strokeWidth="5" />
        <motion.circle cx="56" cy="56" r={r} fill="none" stroke={color} strokeWidth="5"
          strokeLinecap="round" strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - (score / 10) * circ }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1], delay: 0.3 }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span className="font-serif" style={{ fontSize: '2rem', color, lineHeight: 1 }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
          {score}
        </motion.span>
        <span className="text-xs" style={{ color: '#6B6B6B', fontFamily: 'Inter' }}>/10</span>
      </div>
    </div>
  );
}

/* ── Expandable risk card ── */
function RiskCard({ risk, index }) {
  const [open, setOpen] = useState(false);
  const cfg = SEV[risk.severity] || SEV.MEDIUM;
  return (
    <motion.div
      initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.08 + index * 0.055 }}
      className="rounded-[3px] overflow-hidden"
      style={{ background: cfg.bg, border: `0.5px solid ${cfg.border}` }}
    >
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-start justify-between gap-3 px-4 py-3 text-left"
        style={{ cursor: 'pointer' }}>
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="mt-[5px] w-2 h-2 rounded-full flex-shrink-0" style={{ background: cfg.dot }} />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium" style={{ color: '#F9F8F6', fontFamily: 'Inter' }}>{risk.title || risk.issue}</p>
            <p className="text-xs mt-0.5 opacity-60" style={{ color: '#F9F8F6', fontFamily: 'Inter' }}>{risk.clause}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className={`badge-risk ${cfg.cls}`}>{cfg.label}</span>
          {open ? <ChevronUp size={12} style={{ color: '#6B6B6B' }} /> : <ChevronDown size={12} style={{ color: '#6B6B6B' }} />}
        </div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }}>
            <div className="px-4 pb-4 grid grid-cols-1 md:grid-cols-3 gap-4"
              style={{ borderTop: `0.5px solid ${cfg.border}` }}>
              {[
                { label: 'Analysis', text: risk.analysis, color: '#C0BEBB' },
                { label: 'Precise Impact', text: risk.impact, color: '#C0BEBB' },
                { label: 'Action Required', text: risk.recommended_action, color: '#C5A059' },
              ].map((col, i) => (
                <div key={i} className="pt-3">
                  <p className="text-xs mb-1.5 uppercase tracking-wider" style={{ color: '#6B6B6B', fontFamily: 'Inter', fontSize: '0.6rem' }}>{col.label}</p>
                  <p className="text-xs leading-relaxed" style={{ color: col.color, fontFamily: 'Inter', fontWeight: 300 }}>{col.text}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ── Executive Header ── */
function ExecutiveHeader({ data }) {
  const fv = data.final_verdict || {};
  const score = data.score || fv.score || 0;
  let color = scoreColor(score);
  
  const clauses = Object.values(data.clauses || {});
  const missingCount = clauses.filter(c => c.status === 'MISSING').length;
  
  const deps = data.dependencies || [];
  const missingDeps = deps.filter(d => d.status === 'MISSING').length;

  return (
    <motion.div variants={cardV} className="card-luxury p-6 md:p-8 overflow-hidden relative">
      <div className="absolute top-0 left-0 w-1 h-full" style={{ background: color }} />
      <div className="absolute top-0 right-0 w-[300px] h-full opacity-[0.03] pointer-events-none"
        style={{ background: `radial-gradient(circle at right, ${color}, transparent)` }} />

      <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center md:items-start">
        {/* Left: Score */}
        <div className="flex flex-col items-center flex-shrink-0">
          <ScoreRing score={score} />
          <div className="mt-4 flex items-center gap-2 px-3 py-1.5 rounded-[2px]"
            style={{ background: `${color}10`, border: `0.5px solid ${color}30` }}>
            <Shield size={13} style={{ color }} />
            <div className="text-center">
              <p className="text-xs font-medium" style={{ color, fontFamily: 'Inter' }}>Risk Assessment</p>
            </div>
          </div>
        </div>

        {/* Summary + stats */}
        <div className="flex-1 w-full">
          <p className="text-xs tracking-widest mb-3"
            style={{ color: '#C5A059', fontFamily: 'Inter', letterSpacing: '0.14em' }}>EXECUTIVE SUMMARY</p>
          <p className="text-sm leading-relaxed mb-5"
            style={{ color: '#C0BEBB', fontFamily: 'Inter', fontWeight: 300 }}>
            {data.executive_summary}
          </p>

          {/* Stat pills */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {[
              { label: 'Missing Clauses', value: missingCount, c: '#C5A059', bg: 'rgba(197,160,89,0.09)', border: 'rgba(197,160,89,0.22)' },
              { label: 'Missing Deps', value: missingDeps, c: '#9B8AC4', bg: 'rgba(155,138,196,0.09)', border: 'rgba(155,138,196,0.22)' },
            ].map((s, i) => (
              <div key={i} className="p-3 rounded-[2px] text-center"
                style={{ background: s.bg, border: `0.5px solid ${s.border}` }}>
                <p className="font-serif text-xl" style={{ color: s.c }}>{s.value}</p>
                <p className="text-xs mt-0.5" style={{ color: '#6B6B6B', fontFamily: 'Inter', fontSize: '0.65rem' }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ── Top 3 Risks ── */
function TopRisksPanel({ risks }) {
  if (!risks?.length) return null;
  return (
    <motion.div variants={cardV} className="card-luxury overflow-hidden">
      <PanelHeader icon={Zap} label="Top Risks — Immediate Attention" accent="#C0392B" />
      <div className="p-5 space-y-2">
        {risks.slice(0, 3).map((r, i) => {
          const text = typeof r === 'string' ? r : (r.risk_name || r.title || r.issue || '');
          const reason = typeof r === 'string' ? null : (r.issue || r.reason);
          const severity = typeof r === 'string' ? null : r.severity_level;
          return (
            <div key={i} className="flex items-start gap-4 p-3 rounded-[2px]"
              style={{ background: 'rgba(192,57,43,0.05)', border: '0.5px solid rgba(192,57,43,0.18)' }}>
              <span className="font-serif text-xl flex-shrink-0 mt-0.5" style={{ color: '#C0392B', lineHeight: 1 }}>{i + 1}</span>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm leading-relaxed" style={{ color: '#F9F8F6', fontFamily: 'Inter', fontWeight: 300 }}>{text}</p>
                  {severity && <span className="text-[10px] px-1.5 py-0.5 rounded-[2px] flex-shrink-0" style={{ background: 'rgba(192,57,43,0.15)', color: '#C0392B', border: '0.5px solid rgba(192,57,43,0.3)', fontFamily: 'Inter' }}>{severity}</span>}
                </div>
                {reason && <p className="text-xs mt-1 leading-relaxed" style={{ color: '#D0CFCD', fontFamily: 'Inter', fontWeight: 300 }}>{reason}</p>}
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

/* ── Key Risks ── */
function KeyRisksPanel({ riskAnalysis }) {
  if (!riskAnalysis) return null;
  
  const group = (text, label, color) => text && (
    <div className="mb-4">
      <p className="text-xs mb-2 uppercase tracking-widest" style={{ color, fontFamily: 'Inter', opacity: 0.65, fontSize: '0.6rem' }}>{label}</p>
      <div className="rounded-[3px] overflow-hidden p-3" style={{ background: `rgba(255,255,255,0.02)`, border: `0.5px solid rgba(255,255,255,0.05)` }}>
        <p className="text-sm leading-relaxed" style={{ color: '#D0CFCD', fontFamily: 'Inter', fontWeight: 300 }}>{text}</p>
      </div>
    </div>
  );

  return (
    <motion.div variants={cardV} className="card-luxury overflow-hidden">
      <PanelHeader icon={AlertTriangle} label="Detailed Risk Analysis" accent="#C0392B" />
      <div className="p-5">
        {group(riskAnalysis.financial, 'Financial Risk', '#C0392B')}
        {group(riskAnalysis.legal, 'Legal Liability Risk', '#C5A059')}
        {group(riskAnalysis.structural, 'Structural Risk', '#9B8AC4')}
      </div>
    </motion.div>
  );
}

/* ── Clause Status Table ── */
function ClauseStatusTable({ clausesObj }) {
  const clauses = Object.entries(clausesObj || {}).map(([key, c]) => ({
    name: key,
    ...c
  }));

  if (!clauses.length) return null;
  return (
    <motion.div variants={cardV} className="card-luxury overflow-hidden">
      <PanelHeader icon={CheckCircle} label="Clause Presence & Status" accent="#C5A059" count={clauses.length} />
      <div className="p-5 space-y-2">
        {clauses.map((c, i) => {
          const isMissing = c.status === 'MISSING';
          const isWeak = c.status === 'PRESENT_WEAK';
          const bg = isMissing ? 'rgba(192,57,43,0.06)' : (isWeak ? 'rgba(197,160,89,0.06)' : 'rgba(29,122,76,0.05)');
          const border = isMissing ? 'rgba(192,57,43,0.25)' : (isWeak ? 'rgba(197,160,89,0.25)' : 'rgba(29,122,76,0.2)');
          const dotColor = isMissing ? '#C0392B' : (isWeak ? '#C5A059' : '#1D7A4C');
          const cfg = SEV[c.risk?.toUpperCase()] || SEV.MEDIUM;

          return (
            <div key={i} className="flex items-start gap-3 p-3 rounded-[2px]"
              style={{ background: bg, border: `0.5px solid ${border}` }}>
              {isMissing ? <XCircle size={14} style={{ color: dotColor, flexShrink: 0, marginTop: 1 }} />
                : <CheckCircle size={14} style={{ color: dotColor, flexShrink: 0, marginTop: 1 }} />}
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-medium" style={{ color: '#F9F8F6', fontFamily: 'Inter' }}>{c.name}</p>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-[2px]" style={{ background: `${dotColor}20`, color: dotColor, border: `0.5px solid ${dotColor}40` }}>{c.status.replace('_', ' ')}</span>
                  </div>
                  {c.risk && <span className={`badge-risk ${cfg.cls}`}>{cfg.label}</span>}
                </div>
                {c.reason && <p className="text-xs leading-relaxed" style={{ color: '#8B8A88', fontFamily: 'Inter', fontWeight: 300 }}>{c.reason}</p>}
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

/* ── Dependency Risks ── */
function DepsPanel({ deps }) {
  if (!deps || !deps.length) return null;
  
  return (
    <motion.div variants={cardV} className="card-luxury overflow-hidden">
      <PanelHeader icon={Link} label="Document Dependencies" accent="#9B8AC4" count={deps.length} />
      <div className="p-5 space-y-2">
        {deps.map((d, i) => {
          const missing = d.status === 'MISSING';
          return (
            <div key={i} className="flex items-start gap-3 p-3 rounded-[2px]"
              style={{
                background: missing ? 'rgba(192,57,43,0.06)' : 'rgba(29,122,76,0.05)',
                border: `0.5px solid ${missing ? 'rgba(192,57,43,0.25)' : 'rgba(29,122,76,0.2)'}`,
              }}>
              {missing
                ? <AlertCircle size={14} style={{ color: '#C0392B', flexShrink: 0, marginTop: 1 }} />
                : <CheckCircle size={14} style={{ color: '#1D7A4C', flexShrink: 0, marginTop: 1 }} />}
              <div className="flex-1 w-full">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-xs font-medium uppercase" style={{ color: '#F9F8F6', fontFamily: 'Inter' }}>{d.name?.replace('_', ' ')}</p>
                  <span className="text-xs px-1.5 py-0.5 rounded-[2px]"
                    style={{
                      background: missing ? 'rgba(192,57,43,0.15)' : 'rgba(29,122,76,0.12)',
                      color: missing ? '#C0392B' : '#1D7A4C',
                      fontFamily: 'Inter', border: `0.5px solid ${missing ? '#922B21' : '#155C39'}`,
                    }}>
                    {d.status}
                  </span>
                </div>
                {d.impact && (
                  <p className="text-xs mt-1.5 leading-relaxed" style={{ color: '#A0A0A0', fontFamily: 'Inter', fontWeight: 300 }}>{d.impact}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

/* ── Overall Assessment ── */
function AssessmentPanel({ data }) {
  const fv = data.final_verdict || {};
  return (
    <motion.div variants={cardV} className="card-luxury overflow-hidden">
      <PanelHeader icon={Gavel} label="Final Verdict" accent="#C5A059" />
      <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { label: 'Primary Concern', text: fv.primary_concern, icon: AlertTriangle, accent: '#C0392B' },
          { label: 'Negotiation Priority', text: fv.negotiation_priority, icon: TrendingUp, accent: '#1D7A4C' },
        ].map((col, i) => (
          <div key={i} className="p-4 rounded-[2px]"
            style={{ background: `${col.accent}08`, border: `0.5px solid ${col.accent}25` }}>
            <div className="flex items-center gap-2 mb-2">
              <col.icon size={12} style={{ color: col.accent }} />
              <p className="text-xs uppercase tracking-wider" style={{ color: col.accent, fontFamily: 'Inter', fontSize: '0.6rem' }}>{col.label}</p>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: '#C0BEBB', fontFamily: 'Inter', fontWeight: 300 }}>{col.text}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

/* ── Financial Exposure ── */
function FinancialPanel({ exposure }) {
  if (!exposure) return null;
  const cfg = SEV[exposure.risk?.toUpperCase()] || SEV.MEDIUM;
  
  return (
    <motion.div variants={cardV} className="card-luxury overflow-hidden">
      <PanelHeader icon={DollarSign} label="Financial Exposure" accent="#1D7A4C" />
      <div className="p-5">
        <div className="p-4 rounded-[2px]" style={{ background: cfg.bg, border: `0.5px solid ${cfg.border}` }}>
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <p className="text-xs font-medium mb-0.5" style={{ color: cfg.dot, fontFamily: 'Inter' }}>Exposure Type</p>
              <p className="font-serif text-lg" style={{ color: '#F9F8F6' }}>{exposure.type}</p>
            </div>
            <span className={`badge-risk ${cfg.cls} flex-shrink-0`}>{cfg.label}</span>
          </div>
          <p className="text-xs leading-relaxed mb-3" style={{ color: '#A0A0A0', fontFamily: 'Inter', fontWeight: 300 }}>{exposure.reason}</p>
          {exposure.exact_rates && (
            <div className="pt-3 border-t border-white/5">
              <p className="text-[10px] uppercase tracking-wider text-[#6B6B6B] mb-1">Exact Rates Found</p>
              <p className="text-xs font-medium text-[#F9F8F6]">{exposure.exact_rates}</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/* ── Extracted Values ── */
function ExtractedValuesPanel({ values, rawExtraction }) {
  if (!values && !rawExtraction) return null;
  const items = [
    { label: 'Hourly Rate', value: values?.hourly_rate || rawExtraction?.hourly_rate },
    { label: 'Retainer / Deposit', value: values?.retainer || rawExtraction?.security_deposit },
    { label: 'Monthly Fee', value: rawExtraction?.monthly_fee },
    { label: 'Late Fee', value: values?.late_fee || rawExtraction?.late_fee },
    { label: 'Governing Law', value: values?.governing_law },
    { label: 'Non-Compete', value: values?.non_compete_duration },
    { label: 'Dependencies', value: values?.dependencies_referenced?.join(', ') || 'None' },
  ].filter(item => item.value !== undefined);

  return (
    <motion.div variants={cardV} className="card-luxury overflow-hidden">
      <PanelHeader icon={FileText} label="Decoded Intelligence — Raw Extraction" accent="#C5A059" />
      <div className="p-5 grid grid-cols-2 md:grid-cols-3 gap-6">
        {items.map((item, i) => (
          <div key={i}>
            <p className="text-[10px] uppercase tracking-widest text-[#6B6B6B] mb-1">{item.label}</p>
            <p className="text-sm font-medium text-[#F9F8F6]">{item.value || 'N/A'}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

/* ── Disclaimer ── */
function DisclaimerPanel({ disclaimer }) {
  if (!disclaimer) return null;
  return (
    <motion.div variants={cardV} className="mt-8 pt-6 border-t border-white/5 opacity-40">
      <p className="text-[10px] leading-relaxed text-center font-light uppercase tracking-widest" style={{ color: '#8B8A88' }}>
        {disclaimer}
      </p>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────
   Main export
───────────────────────────────────────────────────── */
export default function AnalysisDashboard({ data }) {
  if (!data) return null;
  return (
    <motion.div variants={containerV} initial="hidden" animate="visible" className="w-full space-y-4">
      <motion.div variants={cardV} className="flex items-center gap-4">
        <div className="sep-gold flex-1" />
        <span className="text-xs tracking-widest" style={{ color: '#6B6B6B', fontFamily: 'Inter', fontSize: '0.62rem' }}>
          APEX INTELLIGENCE REPORT
        </span>
        <div className="sep-gold flex-1" />
      </motion.div>

      <ExecutiveHeader data={data} />
      <ExtractedValuesPanel values={data.extracted_values} rawExtraction={data.raw_extraction} />
      <TopRisksPanel risks={data.top_risks} />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <ClauseStatusTable clausesObj={data.clauses} />
        <DepsPanel deps={data.dependencies} />
      </div>

      <KeyRisksPanel riskAnalysis={data.risk_analysis} />
      <FinancialPanel exposure={data.financial_exposure} />
      <AssessmentPanel data={data} />
      <DisclaimerPanel disclaimer={data.disclaimer} />
    </motion.div>
  );
}
