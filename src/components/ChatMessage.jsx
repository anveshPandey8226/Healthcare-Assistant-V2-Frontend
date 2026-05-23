import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'

const INTENT_BADGES = {
  appointment_booking: { label: 'Booking', color: '#0ea5e9', bg: '#e0f2fe' },
  appointment_cancel: { label: 'Cancel', color: '#f43f5e', bg: '#ffe4e6' },
  appointment_modify: { label: 'Reschedule', color: '#f59e0b', bg: '#fef3c7' },
  appointment_retrieve: { label: 'History', color: '#8b5cf6', bg: '#ede9fe' },
  healthcare_faq: { label: 'Health Info', color: '#14b8a6', bg: '#ccfbf1' },
  summarize: { label: 'Summary', color: '#10b981', bg: '#d1fae5' },
  general_chat: { label: 'Chat', color: '#64748b', bg: '#f1f5f9' },
}

const LANG_FLAGS = {
  en: '🇬🇧', hi: '🇮🇳', ml: '🇮🇳', ta: '🇮🇳', te: '🇮🇳', mr: '🇮🇳',
  bn: '🇧🇩', gu: '🇮🇳', pa: '🇮🇳',
}

export default function ChatMessage({ message }) {
  const isUser = message.role === 'user'

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        display: 'flex',
        justifyContent: isUser ? 'flex-end' : 'flex-start',
        marginBottom: 16,
        gap: 10,
        alignItems: 'flex-start',
      }}
    >
      {!isUser && (
        <div style={{
          width: 36,
          height: 36,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #0ea5e9, #14b8a6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 16,
          flexShrink: 0,
          boxShadow: '0 2px 8px rgba(14,165,233,.3)',
        }}>
          🏥
        </div>
      )}

      <div style={{ maxWidth: '78%', minWidth: 80 }}>
        <div style={{
          background: isUser
            ? 'linear-gradient(135deg, #0ea5e9, #0284c7)'
            : 'white',
          color: isUser ? 'white' : 'var(--text-primary)',
          borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
          padding: '12px 16px',
          boxShadow: isUser
            ? '0 4px 12px rgba(14,165,233,.3)'
            : 'var(--shadow-sm)',
          border: isUser ? 'none' : '1px solid var(--border)',
          fontSize: 14,
          lineHeight: 1.6,
        }}>
          {isUser ? (
            <span>{message.content}</span>
          ) : (
            <div className="md-content">
              <ReactMarkdown>{message.content}</ReactMarkdown>
            </div>
          )}
        </div>

        {/* Meta badges for assistant messages */}
        {!isUser && (message.intent || message.language) && (
          <div style={{
            display: 'flex',
            gap: 5,
            marginTop: 6,
            flexWrap: 'wrap',
          }}>
            {message.intent && INTENT_BADGES[message.intent] && (
              <span style={{
                fontSize: 11,
                fontWeight: 600,
                padding: '2px 8px',
                borderRadius: 20,
                background: INTENT_BADGES[message.intent].bg,
                color: INTENT_BADGES[message.intent].color,
              }}>
                {INTENT_BADGES[message.intent].label}
              </span>
            )}
            {message.language && message.language !== 'en' && (
              <span style={{
                fontSize: 11,
                padding: '2px 8px',
                borderRadius: 20,
                background: '#f1f5f9',
                color: '#475569',
              }}>
                {LANG_FLAGS[message.language] || '🌐'} {message.language.toUpperCase()}
              </span>
            )}
          </div>
        )}
      </div>

      {isUser && (
        <div style={{
          width: 36,
          height: 36,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #1e293b, #334155)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 16,
          flexShrink: 0,
        }}>
          👤
        </div>
      )}
    </motion.div>
  )
}
