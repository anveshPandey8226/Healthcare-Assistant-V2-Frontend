import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useChatStore } from '../store/chatStore'

export default function DocumentPanel() {
  const { uploadDocument, analyzeDocument, patientName, patientPhone, onboardingDone } = useChatStore()

  const [uploading, setUploading] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [result,    setResult]    = useState(null)
  const [error,     setError]     = useState(null)
  const [dragOver,  setDragOver]  = useState(false)
  const fileRef = useRef()

  const handleFile = async (file) => {
    if (!file) return
    setError(null)
    setResult(null)

    try {
      setUploading(true)
      const uploadData = await uploadDocument(file)
      setUploading(false)

      setAnalyzing(true)
      // Insights already returned from upload endpoint
      const insights = uploadData.analysis || {}
      setResult({ filename: file.name, insights })
    } catch (e) {
      setError(e.message || 'Failed to process document')
    } finally {
      setUploading(false)
      setAnalyzing(false)
    }
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    handleFile(e.dataTransfer.files[0])
  }

  return (
    <div style={{ padding: '0 16px 16px' }}>
      <div style={{
        fontSize     : '11px',
        fontWeight   : 700,
        letterSpacing: '.08em',
        textTransform: 'uppercase',
        color        : 'var(--text-muted)',
        marginBottom : 12,
      }}>
        📄 Document Analysis
      </div>

      {!onboardingDone && (
        <div style={{
          fontSize    : 12,
          color       : 'var(--text-muted)',
          background  : 'var(--surface-2)',
          borderRadius: 8,
          padding     : '8px 10px',
          marginBottom: 10,
        }}>
          ℹ️ Complete sign-in to link documents to your profile.
        </div>
      )}

      {onboardingDone && (
        <div style={{
          fontSize    : 12,
          color       : 'var(--teal)',
          background  : 'var(--teal-light)',
          borderRadius: 8,
          padding     : '6px 10px',
          marginBottom: 10,
          fontWeight  : 500,
        }}>
          👤 Linked to: {patientName} · {patientPhone}
        </div>
      )}

      {/* Drop Zone */}
      <div
        onClick={() => fileRef.current?.click()}
        onDragOver ={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop     ={onDrop}
        style={{
          border      : `2px dashed ${dragOver ? 'var(--accent)' : 'var(--border-2)'}`,
          borderRadius: 'var(--radius-md)',
          padding     : '20px 12px',
          textAlign   : 'center',
          cursor      : 'pointer',
          background  : dragOver ? 'var(--accent-light)' : 'var(--surface-2)',
          transition  : 'all .2s',
        }}
      >
        <div style={{ fontSize: 28, marginBottom: 6 }}>📁</div>
        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)' }}>
          Drop PDF or TXT here
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
          Click to browse · Lab reports, prescriptions, etc.
        </div>
        <input
          ref     ={fileRef}
          type    ="file"
          accept  =".pdf,.txt"
          style   ={{ display: 'none' }}
          onChange={(e) => handleFile(e.target.files[0])}
        />
      </div>

      {/* Status */}
      <AnimatePresence>
        {(uploading || analyzing) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit   ={{ opacity: 0, height: 0 }}
            style={{
              marginTop  : 10, padding: '10px 12px',
              background : 'var(--accent-light)',
              borderRadius: 'var(--radius-sm)',
              fontSize   : 13, color: 'var(--accent-dark)',
              display    : 'flex', alignItems: 'center', gap: 8,
            }}
          >
            <motion.div
              animate   ={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              style={{ fontSize: 16 }}
            >⚙️</motion.div>
            {uploading ? '📤 Uploading & analysing…' : '🧠 Extracting insights…'}
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              marginTop: 10, padding: '10px 12px',
              background: '#fff1f2', border: '1px solid #fda4af',
              borderRadius: 'var(--radius-sm)', fontSize: 13, color: '#f43f5e',
            }}
          >
            ❌ {error}
          </motion.div>
        )}

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              marginTop: 10, padding: '12px',
              background: 'var(--emerald-light)', border: '1px solid #6ee7b7',
              borderRadius: 'var(--radius-sm)', fontSize: 12,
            }}
          >
            <div style={{ fontWeight: 600, color: 'var(--emerald)', marginBottom: 6 }}>
              ✅ {result.filename}
            </div>

            {result.insights?.doc_type && (
              <div style={{ marginBottom: 4, color: 'var(--text-secondary)' }}>
                <strong>Type:</strong> {result.insights.doc_type}
              </div>
            )}

            {result.insights?.summary && (
              <div style={{ marginBottom: 4, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                <strong>Summary:</strong> {result.insights.summary}
              </div>
            )}

            {result.insights?.key_findings?.length > 0 && (
              <div style={{ marginTop: 6 }}>
                <strong style={{ color: 'var(--text-secondary)' }}>Key Findings:</strong>
                <ul style={{ paddingLeft: 16, marginTop: 4, color: 'var(--text-secondary)' }}>
                  {result.insights.key_findings.map((f, i) => (
                    <li key={i} style={{ marginBottom: 2 }}>{f}</li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
