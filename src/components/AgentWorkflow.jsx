import { motion, AnimatePresence } from 'framer-motion'

const AGENT_META = {
  router_agent            : { label: 'Router Agent',            icon: '🧭', color: '#8b5cf6', bg: '#ede9fe' },
  appointment_agent       : { label: 'Appointment Agent',       icon: '📅', color: '#0ea5e9', bg: '#e0f2fe' },
  rag_agent               : { label: 'RAG Agent',               icon: '🔍', color: '#14b8a6', bg: '#ccfbf1' },
  document_analysis_agent : { label: 'Document Analysis Agent', icon: '📋', color: '#f59e0b', bg: '#fef3c7' },
  summarization_agent     : { label: 'Summarization Agent',     icon: '📝', color: '#10b981', bg: '#d1fae5' },
  response_generator      : { label: 'Response Generator',      icon: '⚡', color: '#10b981', bg: '#d1fae5' },
  error                   : { label: 'Error',                   icon: '⚠️', color: '#f43f5e', bg: '#ffe4e6' },
}

const TOOL_META = {
  fetch_slots          : { label: 'Fetching available slots',    icon: '🔄', color: '#0ea5e9' },
  book_appointment     : { label: 'Booking appointment',         icon: '📝', color: '#10b981' },
  cancel_appointment   : { label: 'Cancelling appointment',      icon: '❌', color: '#f43f5e' },
  modify_appointment   : { label: 'Rescheduling appointment',    icon: '🔁', color: '#f59e0b' },
  retrieve_appointments: { label: 'Retrieving appointments',     icon: '📖', color: '#8b5cf6' },
  summarize_conversation: { label: 'Generating summary',         icon: '🧠', color: '#14b8a6' },
  document_analysis    : { label: 'Analysing document',          icon: '🔬', color: '#f59e0b' },
}

export default function AgentWorkflow({ agentPath, toolCalls, ragContext, isLoading }) {
  if (!agentPath?.length && !isLoading) return null

  return (
    <div style={{
      background  : 'white',
      border      : '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      padding     : '16px',
      marginBottom: '12px',
      boxShadow   : 'var(--shadow-sm)',
    }}>
      <div style={{
        fontSize     : '11px', fontWeight: 700,
        letterSpacing: '.08em', textTransform: 'uppercase',
        color        : 'var(--text-muted)', marginBottom: '12px',
      }}>
        🤖 AI Workflow Execution
      </div>

      {/* Processing indicator */}
      {isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}
        >
          <div style={{ display: 'flex', gap: 4 }}>
            {[0,1,2].map(i => (
              <motion.div key={i}
                animate   ={{ scale: [1,1.4,1], opacity: [0.4,1,0.4] }}
                transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)' }}
              />
            ))}
          </div>
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Processing your request…
          </span>
        </motion.div>
      )}

      {/* Agent path badges */}
      {agentPath?.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
          {agentPath.map((agent, i) => {
            const meta = AGENT_META[agent] || { label: agent, icon: '🤖', color: '#64748b', bg: '#f1f5f9' }
            return (
              <motion.div key={i}
                initial   ={{ opacity: 0, x: -10 }}
                animate   ={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                style={{
                  display    : 'flex', alignItems: 'center', gap: 5,
                  background : meta.bg, border: `1px solid ${meta.color}33`,
                  borderRadius: 20, padding: '3px 10px',
                  fontSize   : 12, fontWeight: 500, color: meta.color,
                }}
              >
                <span>{meta.icon}</span>
                <span>{meta.label}</span>
                {i < agentPath.length - 1 && (
                  <span style={{ color: 'var(--text-muted)', marginLeft: 2 }}>→</span>
                )}
              </motion.div>
            )
          })}
        </div>
      )}

      {/* Tool calls */}
      {toolCalls?.length > 0 && (
        <div style={{ marginTop: 8 }}>
          {toolCalls.map((call, i) => {
            const meta      = TOOL_META[call.tool] || { label: call.tool, icon: '⚙️', color: '#64748b' }
            const isSuccess = call.result?.success !== false
            return (
              <motion.div key={i}
                initial   ={{ opacity: 0, y: 4 }}
                animate   ={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 + 0.2 }}
                style={{
                  display    : 'flex', alignItems: 'flex-start', gap: 8,
                  padding    : '7px 10px',
                  background : isSuccess ? '#f0fdf4' : '#fff1f2',
                  border     : `1px solid ${isSuccess ? '#86efac' : '#fda4af'}`,
                  borderRadius: 8, marginBottom: 4, fontSize: 12,
                }}
              >
                <span style={{ fontSize: 14 }}>{meta.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, color: meta.color }}>{meta.label}</div>
                  {call.result?.message && (
                    <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>
                      {isSuccess ? '✅' : '❌'} {call.result.message}
                    </div>
                  )}
                  {call.result?.total_slots != null && (
                    <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>
                      📊 {call.result.total_slots} slots available
                    </div>
                  )}
                  {call.result?.insights?.doc_type && (
                    <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>
                      📋 {call.result.insights.doc_type} · {call.result.insights.summary?.slice(0, 80)}…
                    </div>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* RAG context */}
      {ragContext?.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            marginTop   : 8, padding: '7px 10px',
            background  : 'var(--teal-light)', border: '1px solid #5eead4',
            borderRadius: 8, fontSize: 12,
          }}
        >
          <div style={{ fontWeight: 600, color: 'var(--teal)', marginBottom: 3 }}>
            🔍 Retrieved {ragContext.length} chunk{ragContext.length > 1 ? 's' : ''} from knowledge base
          </div>
          {ragContext.slice(0, 2).map((doc, i) => (
            <div key={i} style={{ color: 'var(--text-secondary)', marginTop: 2 }}>
              📄 {doc.source} (relevance: {Math.round(doc.relevance_score * 100)}%)
            </div>
          ))}
        </motion.div>
      )}
    </div>
  )
}
