import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, RotateCcw, Shield, ChevronRight } from 'lucide-react';
import VaultUpload from './components/VaultUpload';
import AnalysisDashboard from './components/AnalysisDashboard';
import { useNvidiaVision } from './hooks/useNvidiaVision';

/* ── Progress bar ── */
function ProgressBar({ value }) {
  return (
    <div className="w-full h-[0.5px] rounded-full overflow-hidden"
      style={{ background: 'rgba(249,248,246,0.08)' }}>
      <motion.div
        className="h-full rounded-full"
        style={{ background: 'linear-gradient(90deg, #8A6E3A, #C5A059, #D4B575)' }}
        initial={{ width: '0%' }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      />
    </div>
  );
}

/* ── Processing overlay ── */
function ProcessingState({ progress }) {
  const steps = [
    { pct:  0, label: 'Preparing document…' },
    { pct: 20, label: 'Compressing image…' },
    { pct: 38, label: 'Running OCR pipeline…' },
    { pct: 52, label: 'Segmenting clauses…' },
    { pct: 65, label: 'Running risk engine…' },
    { pct: 78, label: 'Checking for missing protections…' },
    { pct: 82, label: 'Calculating financial exposure…' },
    { pct: 90, label: 'Compiling intelligence report…' },
  ];
  const current = steps.findLast(s => progress >= s.pct) || steps[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="flex flex-col items-center gap-6 py-14"
    >
      {/* Spinner ring */}
      <div className="relative">
        <motion.div
          className="w-16 h-16 rounded-full"
          style={{ border: '0.5px solid rgba(197,160,89,0.2)' }}
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        >
          <div className="absolute inset-0 rounded-full"
            style={{
              background: 'conic-gradient(from 0deg, transparent 70%, #C5A059)',
              borderRadius: '50%',
            }} />
        </motion.div>
        <div className="absolute inset-0 flex items-center justify-center">
          <Shield size={20} style={{ color: '#C5A059' }} />
        </div>
      </div>

      <div className="text-center space-y-2 w-72">
        <motion.p
          key={current.label}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-sm font-serif"
          style={{ color: '#F9F8F6' }}
        >
          {current.label}
        </motion.p>
        <ProgressBar value={progress} />
        <p className="text-xs" style={{ color: '#6B6B6B', fontFamily: 'Inter' }}>
          {Math.round(progress)}% complete
        </p>
      </div>
    </motion.div>
  );
}

/* ── Error state ── */
function ErrorState({ message, onRetry }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center gap-4 py-10 text-center"
    >
      <div className="w-12 h-12 rounded-full flex items-center justify-center"
        style={{ background: 'rgba(192,57,43,0.1)', border: '0.5px solid rgba(192,57,43,0.3)' }}>
        <span style={{ color: '#C0392B', fontSize: '1.2rem' }}>!</span>
      </div>
      <div>
        <p className="font-serif text-base mb-2" style={{ color: '#F9F8F6' }}>Analysis Failed</p>
        <p className="text-sm max-w-sm leading-relaxed" style={{ color: '#6B6B6B', fontFamily: 'Inter' }}>
          {message}
        </p>
      </div>
      <motion.button
        onClick={onRetry}
        className="flex items-center gap-2 px-5 py-2.5 rounded-[2px] text-xs"
        style={{
          background: 'rgba(197,160,89,0.08)',
          border: '0.5px solid rgba(197,160,89,0.3)',
          color: '#C5A059',
          fontFamily: 'Inter',
        }}
        whileHover={{ background: 'rgba(197,160,89,0.15)' }}
        whileTap={{ scale: 0.97 }}
      >
        <RotateCcw size={13} /> Try Again
      </motion.button>
    </motion.div>
  );
}

/* ────────────────────────────────────────────────────
   Root App
─────────────────────────────────────────────────────── */
export default function App() {
  const [file, setFile] = useState(null);
  const { status, data, error, progress, analyze, reset } = useNvidiaVision();

  const handleFile = useCallback((f) => {
    setFile(f);
    reset();
  }, [reset]);

  const handleAnalyze = () => {
    if (file) analyze(file);
  };

  const handleReset = () => {
    setFile(null);
    reset();
  };

  const isProcessing = status === 'uploading' || status === 'processing';
  const isDone = status === 'done';
  const isError = status === 'error';
  const hasFile = !!file;

  return (
    <div className="min-h-screen" style={{ background: '#1A1A1A' }}>

      {/* ── Top bar ── */}
      <header style={{ borderBottom: '0.5px solid rgba(249,248,246,0.07)' }}>
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Wordmark */}
            <div className="w-7 h-7 rounded-[2px] flex items-center justify-center"
              style={{ background: 'rgba(197,160,89,0.12)', border: '0.5px solid rgba(197,160,89,0.4)' }}>
              <span className="font-serif text-sm" style={{ color: '#C5A059' }}>B</span>
            </div>
            <span className="font-serif text-lg tracking-wide" style={{ color: '#F9F8F6' }}>
              Brief<span style={{ color: '#C5A059' }}>.</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full gold-pulse" style={{ background: '#C5A059' }} />
            <span className="text-xs" style={{ color: '#6B6B6B', fontFamily: 'Inter' }}>
              Powered by Llama 3.2 Vision · NVIDIA NIM
            </span>
          </div>
        </div>
      </header>

      {/* ── Main content ── */}
      <main className="max-w-6xl mx-auto px-6 py-14">

        <AnimatePresence mode="wait">
          {!isDone ? (
            <motion.div
              key="upload-zone"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center"
            >
              {/* ── Hero headline ── */}
              <div className="text-center mb-14 max-w-2xl">
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="text-xs tracking-widest mb-4"
                  style={{ color: '#C5A059', fontFamily: 'Inter', letterSpacing: '0.18em' }}
                >
                  LEGAL VISION DECODER
                </motion.p>
                <motion.h1
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="font-serif leading-tight mb-5"
                  style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', color: '#F9F8F6' }}
                >
                  What does this contract
                  <br />
                  <em style={{ color: '#C5A059' }}>actually</em> say?
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-sm leading-relaxed"
                  style={{ color: '#6B6B6B', fontFamily: 'Inter', fontWeight: 300 }}
                >
                  Upload any legal document. Our AI reads the fine print, finds the traps,
                  and gives you the truth in plain language — no law degree required.
                </motion.p>
              </div>

              {/* ── Upload card ── */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="w-full max-w-xl mb-6"
              >
                <VaultUpload onFile={handleFile} disabled={isProcessing} />
              </motion.div>

              {/* ── CTA / Processing ── */}
              <AnimatePresence mode="wait">
                {isProcessing ? (
                  <ProcessingState key="processing" progress={progress} />
                ) : isError ? (
                  <ErrorState key="error" message={error} onRetry={handleReset} />
                ) : (
                  <motion.div
                    key="cta"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center gap-4"
                  >
                    <motion.button
                      onClick={handleAnalyze}
                      disabled={!hasFile}
                      className="flex items-center gap-3 px-8 py-3.5 rounded-[2px] text-sm relative overflow-hidden"
                      style={{
                        background: hasFile
                          ? 'linear-gradient(135deg, #8A6E3A, #C5A059)'
                          : 'rgba(249,248,246,0.04)',
                        border: `0.5px solid ${hasFile ? '#C5A059' : 'rgba(249,248,246,0.1)'}`,
                        color: hasFile ? '#1A1A1A' : '#4A4A4A',
                        fontFamily: 'Inter',
                        fontWeight: 500,
                        cursor: hasFile ? 'pointer' : 'not-allowed',
                        letterSpacing: '0.04em',
                      }}
                      whileHover={hasFile ? { scale: 1.02 } : {}}
                      whileTap={hasFile ? { scale: 0.98 } : {}}
                    >
                      {isProcessing
                        ? <><Loader2 size={15} className="animate-spin" /> Decoding…</>
                        : <><Shield size={15} /> Decode Document <ChevronRight size={14} /></>
                      }
                    </motion.button>

                    <p className="text-xs" style={{ color: '#3A3A3A', fontFamily: 'Inter' }}>
                      Your document never leaves your browser. Analysis is done via encrypted API call.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            /* ── Results ── */
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
            >
              {/* Results header */}
              <div className="flex items-center justify-between mb-10">
                <div>
                  <p className="text-xs tracking-widest mb-2"
                    style={{ color: '#C5A059', fontFamily: 'Inter', letterSpacing: '0.15em' }}>
                    DECODED
                  </p>
                  <h2 className="font-serif text-2xl" style={{ color: '#F9F8F6' }}>
                    {data?.contractType || 'Intelligence Report'}
                  </h2>
                </div>
                <motion.button
                  onClick={handleReset}
                  className="flex items-center gap-2 px-4 py-2 rounded-[2px] text-xs"
                  style={{
                    background: 'rgba(249,248,246,0.04)',
                    border: '0.5px solid rgba(249,248,246,0.12)',
                    color: '#6B6B6B',
                    fontFamily: 'Inter',
                  }}
                  whileHover={{ borderColor: 'rgba(197,160,89,0.4)', color: '#C5A059' }}
                  whileTap={{ scale: 0.97 }}
                >
                  <RotateCcw size={12} /> New Document
                </motion.button>
              </div>

              <AnalysisDashboard data={data} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* ── Footer ── */}
      <footer className="mt-20 pb-8" style={{ borderTop: '0.5px solid rgba(249,248,246,0.06)' }}>
        <div className="max-w-6xl mx-auto px-6 pt-6 flex items-center justify-between">
          <span className="font-serif text-sm" style={{ color: '#3A3A3A' }}>
            Brief<span style={{ color: '#5A4A2A' }}>.</span>
          </span>
          <p className="text-xs" style={{ color: '#3A3A3A', fontFamily: 'Inter' }}>
            AI analysis is informational only. Consult a qualified attorney for legal advice.
          </p>
        </div>
      </footer>
    </div>
  );
}
