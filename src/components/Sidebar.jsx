import { motion } from 'framer-motion'
import { useChatStore } from '../store/chatStore'
import DocumentPanel from './DocumentPanel'

const DEPARTMENTS = [
  { name: 'Cardiology',       icon: '❤️', color: '#f43f5e' },
  { name: 'Orthopedics',      icon: '🦴', color: '#f59e0b' },
  { name: 'Neurology',        icon: '🧠', color: '#8b5cf6' },
  { name: 'Pediatrics',       icon: '👶', color: '#10b981' },
  { name: 'Dermatology',      icon: '🫁', color: '#0ea5e9' },
  { name: 'General Medicine', icon: '💊', color: '#14b8a6' },
]

export default function Sidebar() {
  const { sendMessage, patientName, patientPhone, resetAll } = useChatStore()

  const QUICK_ACTIONS = [
    {
      icon: '📅', label: 'Book Appointment',
      prompt: `I want to book an appointment with a cardiologist for next Monday at 10 AM.`,
    },
    {
      icon: '📖', label: 'My Appointments',
      prompt: patientPhone
        ? `Show me all my appointments. My phone is ${patientPhone}.`
        : 'Show me my appointments.',
    },
    {
      icon: '❌', label: 'Cancel Appointment',
      prompt: 'I want to cancel my appointment. Please show my appointments first.',
    },
    {
      icon: '🔁', label: 'Reschedule',
      prompt: 'I need to reschedule an appointment.',
    },
    {
      icon: '🏥', label: 'Find Doctors',
      prompt: 'What departments and doctors are available at this hospital?',
    },
    {
      icon: '💊', label: 'Health FAQ',
      prompt: 'What should I bring to my first appointment at the hospital?',
    },
    {
      icon: '🚨', label: 'Emergency Info',
      prompt: 'What are the emergency services available and when should I go to the emergency department?',
    },
    {
      icon: '📝', label: 'Summarise Chat',
      prompt: 'Please summarise our conversation so far.',
    },
    {
      icon: '🌐', label: 'Hindi Support',
      prompt: 'मुझे कार्डियोलॉजी विभाग में अपॉइंटमेंट बुक करनी है। कृपया मदद करें।',
    },
  ]

  return (
    <div style={{
      width      : 'var(--sidebar-w)',
      background : 'white',
      borderRight: '1px solid var(--border)',
      display    : 'flex',
      flexDirection: 'column',
      overflow   : 'hidden',
      flexShrink : 0,
    }}>
      {/* Brand */}
      <div style={{
        padding   : '20px 20px 16px',
        borderBottom: '1px solid var(--border)',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 12,
            background: 'linear-gradient(135deg, #0ea5e9, #14b8a6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 20, boxShadow: '0 4px 12px rgba(14,165,233,.4)',
          }}>🏥</div>
          <div>
            <div style={{
              fontFamily: 'var(--font-display)',
              fontSize  : 18, fontWeight: 600, color: 'white', lineHeight: 1.2,
            }}>MedAssist AI</div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 1 }}>
              Healthcare Assistant
            </div>
          </div>
        </div>

        {/* Patient badge */}
        {patientName && (
          <div style={{
            marginTop  : 10, padding: '7px 12px',
            background : 'rgba(14,165,233,.18)',
            borderRadius: 8, fontSize: 12, color: '#7dd3fc',
            display    : 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <span>👤 {patientName} · {patientPhone}</span>
            <button
              onClick={resetAll}
              style={{
                background: 'transparent', border: 'none',
                color: '#94a3b8', cursor: 'pointer', fontSize: 12, padding: 0,
              }}
              title="Switch patient"
            >
              ↩
            </button>
          </div>
        )}

        <div style={{
          marginTop  : patientName ? 8 : 12,
          padding    : '8px 12px',
          background : 'rgba(255,255,255,.06)',
          borderRadius: 8, fontSize: 12, color: '#94a3b8',
          display    : 'flex', alignItems: 'center', gap: 6,
        }}>
          <span style={{
            width: 7, height: 7, borderRadius: '50%',
            background: '#10b981', display: 'inline-block', boxShadow: '0 0 6px #10b981',
          }} />
          Gemini + LangGraph · Live Streaming
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 0' }}>
        {/* Quick Actions */}
        <div style={{ padding: '0 16px', marginBottom: 16 }}>
          <div style={{
            fontSize: '11px', fontWeight: 700, letterSpacing: '.08em',
            textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 8,
          }}>
            Quick Actions
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {QUICK_ACTIONS.map((action, i) => (
              <motion.button
                key={i}
                whileHover={{ x: 3, background: 'var(--surface-2)' }}
                whileTap  ={{ scale: 0.98 }}
                onClick={() => sendMessage(action.prompt)}
                style={{
                  display    : 'flex', alignItems: 'center', gap: 8,
                  padding    : '8px 10px', borderRadius: 'var(--radius-sm)',
                  border     : '1px solid transparent', background: 'transparent',
                  cursor     : 'pointer', textAlign: 'left', fontSize: 13,
                  color      : 'var(--text-secondary)', transition: 'all .15s', width: '100%',
                }}
              >
                <span style={{ fontSize: 15 }}>{action.icon}</span>
                <span style={{ fontWeight: 500 }}>{action.label}</span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Departments */}
        <div style={{ padding: '0 16px', marginBottom: 16 }}>
          <div style={{
            fontSize: '11px', fontWeight: 700, letterSpacing: '.08em',
            textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 8,
          }}>
            Departments
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {DEPARTMENTS.map((dept, i) => (
              <motion.button
                key={i}
                whileHover={{ scale: 1.03 }}
                whileTap  ={{ scale: 0.97 }}
                onClick={() => sendMessage(`What doctors are available in ${dept.name}? I'd like to book an appointment.`)}
                style={{
                  padding     : '8px 6px', borderRadius: 'var(--radius-sm)',
                  border      : `1px solid ${dept.color}33`, background: `${dept.color}0d`,
                  cursor      : 'pointer', textAlign: 'center', fontSize: 11,
                  fontWeight  : 600, color: dept.color, transition: 'all .15s',
                }}
              >
                <div style={{ fontSize: 18, marginBottom: 3 }}>{dept.icon}</div>
                {dept.name}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Document Panel */}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
          <DocumentPanel />
        </div>
      </div>
    </div>
  )
}
