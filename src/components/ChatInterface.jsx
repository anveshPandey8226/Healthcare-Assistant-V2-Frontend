import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useChatStore } from '../store/chatStore'
import ChatMessage from './ChatMessage'
import AgentWorkflow from './AgentWorkflow'

const WELCOME_PROMPTS = [
  "Book an appointment with a cardiologist",
  "What documents do I need to bring?",
  "Tell me about available departments",
  "Show emergency contact information",
]

export default function ChatInterface() {
  const {
    messages, isLoading, streamingResponse,
    currentToolCalls, currentAgentPath, currentRagContext,
    patientName, error,
    sendMessage, clearChat,
  } = useChatStore()

  const [input, setInput] = [
    useRef(''),
    (v) => { inputRef.current && (inputRef.current.value = v) },
  ]
  const inputRef = useRef()
  const bottomRef = useRef()

  // Keep a local controlled value for the textarea (avoids re-renders on every keystroke)
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamingResponse, isLoading])

  const handleSend = () => {
    const text = inputRef.current?.value.trim()
    if (!text || isLoading) return
    inputRef.current.value = ''
    sendMessage(text)
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const showWorkflow = isLoading || currentAgentPath?.length > 0

  return (
    <div style={{
      flex     : 1,
      display  : 'flex',
      flexDirection: 'column',
      overflow : 'hidden',
      background: 'var(--bg)',
    }}>
      {/* Header */}
      <div style={{
        background  : 'white',
        borderBottom: '1px solid var(--border)',
        padding     : '14px 24px',
        display     : 'flex',
        alignItems  : 'center',
        justifyContent: 'space-between',
        boxShadow   : 'var(--shadow-sm)',
      }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>
            AI Health Assistant
            {patientName && (
              <span style={{
                marginLeft  : 10,
                fontSize    : 13,
                fontWeight  : 500,
                color       : 'var(--accent)',
                background  : 'var(--accent-light)',
                padding     : '2px 10px',
                borderRadius: 20,
              }}>
                👤 {patientName}
              </span>
            )}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 1 }}>
            Multi-agent system • Gemini + LangGraph • ChromaDB RAG • Live Streaming
          </div>
        </div>
        <button
          onClick={clearChat}
          style={{
            padding     : '6px 14px',
            borderRadius: 'var(--radius-sm)',
            border      : '1px solid var(--border)',
            background  : 'white',
            cursor      : 'pointer',
            fontSize    : 12,
            color       : 'var(--text-secondary)',
            fontWeight  : 500,
          }}
        >
          🗑️ Clear
        </button>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
        {messages.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: 'center', paddingTop: 40 }}
          >
            <div style={{ fontSize: 48, marginBottom: 12 }}>🏥</div>
            <div style={{
              fontFamily: 'var(--font-display)',
              fontSize  : 24,
              fontWeight: 600,
              color     : 'var(--text-primary)',
              marginBottom: 6,
            }}>
              How can I help you today{patientName ? `, ${patientName}` : ''}?
            </div>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 32 }}>
              Book appointments, check health questions, upload lab reports, and more.
            </div>
            <div style={{
              display       : 'flex',
              flexWrap      : 'wrap',
              gap           : 10,
              justifyContent: 'center',
              maxWidth      : 600,
              margin        : '0 auto',
            }}>
              {WELCOME_PROMPTS.map((prompt, i) => (
                <motion.button
                  key={i}
                  initial   ={{ opacity: 0, y: 10 }}
                  animate   ={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ scale: 1.03 }}
                  whileTap  ={{ scale: 0.97 }}
                  onClick={() => sendMessage(prompt)}
                  style={{
                    padding     : '10px 18px',
                    borderRadius: 20,
                    border      : '1px solid var(--border)',
                    background  : 'white',
                    cursor      : 'pointer',
                    fontSize    : 13,
                    color       : 'var(--text-secondary)',
                    fontWeight  : 500,
                    boxShadow   : 'var(--shadow-sm)',
                  }}
                >
                  {prompt}
                </motion.button>
              ))}
            </div>
          </motion.div>
        ) : (
          messages.map(msg => <ChatMessage key={msg.id} message={msg} />)
        )}

        {/* Live streaming bubble */}
        <AnimatePresence>
          {isLoading && streamingResponse && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit   ={{ opacity: 0 }}
              style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 16 }}
            >
              <div style={{
                width      : 36, height: 36, borderRadius: '50%',
                background : 'linear-gradient(135deg, #0ea5e9, #14b8a6)',
                display    : 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize   : 16, flexShrink: 0,
              }}>🏥</div>
              <div style={{
                background  : 'white',
                border      : '1px solid var(--border)',
                borderRadius: '18px 18px 18px 4px',
                padding     : '12px 16px',
                fontSize    : 14,
                lineHeight  : 1.6,
                color       : 'var(--text-primary)',
                maxWidth    : '78%',
                whiteSpace  : 'pre-wrap',
              }}>
                {streamingResponse}
                <motion.span
                  animate   ={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                  style={{ display: 'inline-block', marginLeft: 2 }}
                >▍</motion.span>
              </div>
            </motion.div>
          )}

          {/* Thinking dots (before first token) */}
          {isLoading && !streamingResponse && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit   ={{ opacity: 0 }}
              style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}
            >
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'linear-gradient(135deg, #0ea5e9, #14b8a6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16, flexShrink: 0,
              }}>🏥</div>
              <div style={{
                background: 'white', border: '1px solid var(--border)',
                borderRadius: '18px 18px 18px 4px', padding: '12px 18px',
                display: 'flex', gap: 5, alignItems: 'center',
              }}>
                {[0, 1, 2].map(i => (
                  <motion.div key={i}
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: .8, repeat: Infinity, delay: i * .15 }}
                    style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)' }}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Workflow trace */}
        {showWorkflow && (
          <div style={{ marginTop: 8 }}>
            <AgentWorkflow
              agentPath  ={currentAgentPath}
              toolCalls  ={currentToolCalls}
              ragContext  ={currentRagContext}
              isLoading  ={isLoading}
            />
          </div>
        )}

        {/* Error */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              padding     : '10px 14px',
              background  : '#fff1f2',
              border      : '1px solid #fda4af',
              borderRadius: 'var(--radius-sm)',
              fontSize    : 13,
              color       : '#f43f5e',
              marginBottom: 12,
            }}
          >
            ⚠️ {error}
          </motion.div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{
        background: 'white',
        borderTop : '1px solid var(--border)',
        padding   : '16px 24px',
        boxShadow : '0 -4px 20px rgba(0,0,0,.04)',
      }}>
        <div style={{
          display    : 'flex',
          gap        : 10,
          alignItems : 'flex-end',
          background : 'var(--surface-2)',
          border     : '1px solid var(--border)',
          borderRadius: 16,
          padding    : '8px 8px 8px 16px',
        }}>
          <textarea
            ref={inputRef}
            onKeyDown={handleKey}
            placeholder="Ask about appointments, health questions, symptoms… (Hindi, Tamil, Malayalam supported)"
            disabled={isLoading}
            rows={1}
            style={{
              flex      : 1,
              border    : 'none',
              background: 'transparent',
              outline   : 'none',
              resize    : 'none',
              fontSize  : 14,
              lineHeight: 1.5,
              color     : 'var(--text-primary)',
              fontFamily: 'var(--font-body)',
              maxHeight : 120,
              padding   : '4px 0',
            }}
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap  ={{ scale: 0.95 }}
            onClick={handleSend}
            disabled={isLoading}
            style={{
              width       : 40, height: 40,
              borderRadius: 12,
              border      : 'none',
              background  : isLoading ? 'var(--border)' : 'linear-gradient(135deg, #0ea5e9, #0284c7)',
              cursor      : isLoading ? 'not-allowed' : 'pointer',
              display     : 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize    : 16, flexShrink: 0,
              boxShadow   : isLoading ? 'none' : '0 4px 12px rgba(14,165,233,.35)',
              transition  : 'all .15s',
            }}
          >
            {isLoading ? '⏳' : '➤'}
          </motion.button>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8, textAlign: 'center' }}>
          Press Enter to send • Shift+Enter for new line • Responses stream live 🔴
        </div>
      </div>
    </div>
  )
}
