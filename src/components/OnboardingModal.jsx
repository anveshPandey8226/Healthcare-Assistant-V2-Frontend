import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useChatStore } from '../store/chatStore'

export default function OnboardingModal() {
  const { onboardingDone, setPatientIdentity } = useChatStore()
  const [name,  setName]  = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')

  if (onboardingDone) return null

  const handleSubmit = () => {
    if (!name.trim())  { setError('Please enter your name.');         return }
    if (!phone.trim()) { setError('Please enter your phone number.'); return }
    setPatientIdentity(name.trim(), phone.trim())
  }

  const handleKey = (e) => {
    if (e.key === 'Enter') handleSubmit()
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        style={{
          position      : 'fixed',
          inset         : 0,
          background    : 'rgba(15,23,42,0.65)',
          display       : 'flex',
          alignItems    : 'center',
          justifyContent: 'center',
          zIndex        : 1000,
          backdropFilter: 'blur(4px)',
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.95 }}
          animate={{ opacity: 1, y: 0,  scale: 1 }}
          transition={{ type: 'spring', damping: 22, stiffness: 260 }}
          style={{
            background   : 'white',
            borderRadius : 20,
            padding      : '36px 32px',
            width        : '100%',
            maxWidth     : 420,
            boxShadow    : '0 24px 80px rgba(0,0,0,.18)',
            border       : '1px solid #e2e8f0',
          }}
        >
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{ fontSize: 48, marginBottom: 10 }}>🏥</div>
            <div style={{
              fontFamily: 'var(--font-display)',
              fontSize  : 22,
              fontWeight: 600,
              color     : 'var(--text-primary)',
              marginBottom: 6,
            }}>
              Welcome to MedAssist AI
            </div>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              To get started and pull up your appointment history,
              please share your name and phone number.
            </div>
          </div>

          {/* Fields */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{
                display    : 'block',
                fontSize   : 12,
                fontWeight : 600,
                color      : 'var(--text-secondary)',
                marginBottom: 5,
                letterSpacing: '.04em',
              }}>
                FULL NAME
              </label>
              <input
                autoFocus
                value      ={name}
                onChange   ={e => { setName(e.target.value); setError('') }}
                onKeyDown  ={handleKey}
                placeholder="e.g. Priya Sharma"
                style={{
                  width        : '100%',
                  padding      : '11px 14px',
                  borderRadius : 10,
                  border       : `1.5px solid ${error && !name ? '#fda4af' : '#e2e8f0'}`,
                  fontSize     : 14,
                  color        : 'var(--text-primary)',
                  outline      : 'none',
                  fontFamily   : 'var(--font-body)',
                  transition   : 'border-color .15s',
                }}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur ={e => e.target.style.borderColor = error && !name ? '#fda4af' : '#e2e8f0'}
              />
            </div>

            <div>
              <label style={{
                display    : 'block',
                fontSize   : 12,
                fontWeight : 600,
                color      : 'var(--text-secondary)',
                marginBottom: 5,
                letterSpacing: '.04em',
              }}>
                PHONE NUMBER
              </label>
              <input
                value      ={phone}
                onChange   ={e => { setPhone(e.target.value); setError('') }}
                onKeyDown  ={handleKey}
                placeholder="e.g. 9876543210"
                type="tel"
                style={{
                  width       : '100%',
                  padding     : '11px 14px',
                  borderRadius: 10,
                  border      : `1.5px solid ${error && !phone ? '#fda4af' : '#e2e8f0'}`,
                  fontSize    : 14,
                  color       : 'var(--text-primary)',
                  outline     : 'none',
                  fontFamily  : 'var(--font-body)',
                  transition  : 'border-color .15s',
                }}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur ={e => e.target.style.borderColor = error && !phone ? '#fda4af' : '#e2e8f0'}
              />
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ fontSize: 13, color: '#f43f5e' }}
              >
                ⚠️ {error}
              </motion.div>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap ={{ scale: 0.97 }}
              onClick={handleSubmit}
              style={{
                marginTop   : 6,
                padding     : '13px',
                borderRadius: 12,
                border      : 'none',
                background  : 'linear-gradient(135deg, #0ea5e9, #0284c7)',
                color       : 'white',
                fontWeight  : 600,
                fontSize    : 15,
                cursor      : 'pointer',
                boxShadow   : '0 4px 14px rgba(14,165,233,.35)',
                fontFamily  : 'var(--font-body)',
              }}
            >
              Continue →
            </motion.button>

            <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
              Your information is used only to manage your appointments.
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
