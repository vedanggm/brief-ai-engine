import { useCallback, useRef, useState } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { Upload, FileText, ImageIcon, X, Sparkles } from 'lucide-react';

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/tiff', 'application/pdf', 'text/plain'];

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

export default function VaultUpload({ onFile, disabled }) {
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState(null);
  const [fileInfo, setFileInfo] = useState(null);
  const inputRef = useRef(null);
  const controls = useAnimation();

  const handleFile = useCallback((file) => {
    if (!file) return;
    const isTxt = file.name.endsWith('.txt') || file.type === 'text/plain';
    if (!ACCEPTED.includes(file.type) && !isTxt) {
      alert('Please upload a JPG, PNG, WebP, TIFF, PDF, or TXT file.');
      return;
    }
    setFileInfo({ name: file.name, size: formatBytes(file.size), type: file.type });
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setPreview(url);
    } else {
      setPreview(null);
    }
    onFile(file);
  }, [onFile]);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    controls.stop();
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  }, [handleFile, controls]);

  const onDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
    controls.start({
      backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
      transition: { duration: 2, repeat: Infinity, ease: 'linear' },
    });
  };

  const onDragLeave = () => {
    setDragOver(false);
    controls.stop();
  };

  const clearFile = (e) => {
    e.stopPropagation();
    setPreview(null);
    setFileInfo(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const isImage = fileInfo?.type?.startsWith('image/');

  return (
    <div className="w-full">
      {/* ── Liquid border wrapper ── */}
      <motion.div
        className="relative p-[1px] rounded-[4px] cursor-pointer"
        style={{
          background: dragOver
            ? 'linear-gradient(135deg, #C5A059, #2E2E2E, #C5A059, #8A6E3A)'
            : 'linear-gradient(135deg, rgba(197,160,89,0.4), rgba(46,46,46,0.8), rgba(197,160,89,0.2))',
          backgroundSize: '300% 300%',
        }}
        animate={dragOver ? {
          backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
        } : { backgroundPosition: '0% 50%' }}
        transition={{ duration: 2, repeat: dragOver ? Infinity : 0, ease: 'linear' }}
        onClick={() => !disabled && !fileInfo && inputRef.current?.click()}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
      >
        <motion.div
          className="rounded-[3px] overflow-hidden"
          style={{ background: '#1A1A1A' }}
          animate={dragOver ? { scale: 1.005 } : { scale: 1 }}
          transition={{ duration: 0.2 }}
        >
          <AnimatePresence mode="wait">
            {fileInfo ? (
              /* ── File preview state ── */
              <motion.div
                key="preview"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
                className="relative flex items-center gap-5 p-6"
              >
                {/* Thumbnail or icon */}
                <div className="flex-shrink-0 w-16 h-20 rounded-[2px] overflow-hidden border"
                  style={{ borderWidth: '0.5px', borderColor: 'rgba(197,160,89,0.3)' }}>
                  {isImage && preview ? (
                    <img src={preview} alt="preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"
                      style={{ background: '#242424' }}>
                      <FileText size={24} style={{ color: '#C5A059' }} />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-serif text-sm truncate" style={{ color: '#F9F8F6' }}>
                    {fileInfo.name}
                  </p>
                  <p className="text-xs mt-1" style={{ color: '#6B6B6B', fontFamily: 'Inter' }}>
                    {fileInfo.size} · {(fileInfo.type === 'text/plain' ? 'TXT' : fileInfo.type.split('/')[1]?.toUpperCase()) || 'FILE'}
                  </p>
                  <div className="flex items-center gap-1.5 mt-3">
                    <div className="w-2 h-2 rounded-full gold-pulse"
                      style={{ background: '#C5A059' }} />
                    <span className="text-xs" style={{ color: '#C5A059', fontFamily: 'Inter' }}>
                      Ready for analysis
                    </span>
                  </div>
                </div>

                {/* Clear */}
                {!disabled && (
                  <motion.button
                    onClick={clearFile}
                    className="flex-shrink-0 p-1.5 rounded-[2px]"
                    style={{ background: 'rgba(249,248,246,0.05)', border: '0.5px solid rgba(249,248,246,0.1)' }}
                    whileHover={{ scale: 1.1, background: 'rgba(192,57,43,0.15)' }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <X size={14} style={{ color: '#6B6B6B' }} />
                  </motion.button>
                )}
              </motion.div>
            ) : (
              /* ── Empty drop state ── */
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col items-center justify-center py-16 px-8 text-center"
              >
                {/* Animated icon */}
                <motion.div
                  className="relative mb-6"
                  animate={dragOver
                    ? { scale: 1.15, rotate: [0, -5, 5, 0] }
                    : { scale: [1, 1.04, 1] }}
                  transition={dragOver
                    ? { duration: 0.4 }
                    : { duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <div className="w-16 h-16 rounded-full flex items-center justify-center"
                    style={{
                      background: 'rgba(197,160,89,0.08)',
                      border: '0.5px solid rgba(197,160,89,0.3)',
                    }}>
                    {dragOver
                      ? <ImageIcon size={28} style={{ color: '#C5A059' }} />
                      : <Upload size={28} style={{ color: '#C5A059' }} />
                    }
                  </div>
                  {/* Sparkle accents */}
                  <motion.div
                    className="absolute -top-1 -right-1"
                    animate={{ opacity: [0, 1, 0], scale: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                  >
                    <Sparkles size={12} style={{ color: '#C5A059' }} />
                  </motion.div>
                </motion.div>

                <h3 className="font-serif text-lg mb-2" style={{ color: '#F9F8F6' }}>
                  {dragOver ? 'Release to Decode' : 'Drop Your Document'}
                </h3>
                <p className="text-xs leading-relaxed mb-4" style={{ color: '#6B6B6B', fontFamily: 'Inter' }}>
                  Contracts, NDAs, Leases, Term Sheets — any legal document image
                </p>
                <div className="sep-gold w-24 mb-4" />
                <p className="text-xs" style={{ color: '#8A6E3A', fontFamily: 'Inter' }}>
                  JPG · PNG · WebP · TIFF · PDF · TXT
                </p>
                <motion.p
                  className="mt-4 text-xs px-4 py-2 rounded-[2px]"
                  style={{
                    color: '#C5A059',
                    border: '0.5px solid rgba(197,160,89,0.25)',
                    background: 'rgba(197,160,89,0.05)',
                    fontFamily: 'Inter',
                  }}
                  whileHover={{ background: 'rgba(197,160,89,0.1)' }}
                >
                  or click to browse files
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>

      <input
        ref={inputRef}
        type="file"
        accept={[...ACCEPTED, '.txt'].join(',')}
        className="hidden"
        onChange={e => handleFile(e.target.files?.[0])}
        disabled={disabled}
      />
    </div>
  );
}
