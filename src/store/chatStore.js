import { create } from 'zustand'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export const useChatStore = create((set, get) => ({
  // ── Patient identity (set during onboarding) ────────────────────────────
  patientName : '',
  patientPhone: '',
  onboardingDone: false,

  // ── Chat state ──────────────────────────────────────────────────────────
  messages         : [],
  isLoading        : false,
  streamingResponse: '',        // accumulates token chunks while streaming
  currentToolCalls : [],
  currentAgentPath : [],
  currentRagContext: [],
  currentDocInsights: {},
  error            : null,

  // ── Onboarding ──────────────────────────────────────────────────────────
  setPatientIdentity: (name, phone) =>
    set({ patientName: name, patientPhone: phone, onboardingDone: true }),

  // ── Send message (streaming) ────────────────────────────────────────────
  sendMessage: async (text) => {
    const { patientName, patientPhone, messages } = get()

    const userMsg = { role: 'user', content: text, id: Date.now() }
    set(s => ({
      messages         : [...s.messages, userMsg],
      isLoading        : true,
      streamingResponse: '',
      currentToolCalls : [],
      currentAgentPath : [],
      currentRagContext: [],
      currentDocInsights: {},
      error            : null,
    }))

    // Build history WITHOUT the message we just pushed (avoid duplicate)
    const history = messages.map(({ role, content }) => ({ role, content }))

    try {
      const resp = await fetch(`${API_BASE}/api/chat/stream`, {
        method : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({
          message      : text,
          history,
          patient_name : patientName,
          patient_phone: patientPhone,
        }),
      })

      if (!resp.ok) throw new Error(`HTTP ${resp.status}`)

      const reader  = resp.body.getReader()
      const decoder = new TextDecoder()
      let   buffer  = ''

      // SSE parser
      const parseSSE = (raw) => {
        const events = []
        const blocks = raw.split('\n\n')
        for (const block of blocks) {
          if (!block.trim()) continue
          let event = 'message'
          let data  = ''
          for (const line of block.split('\n')) {
            if (line.startsWith('event: ')) event = line.slice(7).trim()
            if (line.startsWith('data: '))  data  = line.slice(6).trim()
          }
          if (data) events.push({ event, data })
        }
        return events
      }

      let finalMetadata = null

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })

        // Process all complete SSE blocks (separated by \n\n)
        const lastDouble = buffer.lastIndexOf('\n\n')
        if (lastDouble === -1) continue
        const complete = buffer.slice(0, lastDouble + 2)
        buffer         = buffer.slice(lastDouble + 2)

        for (const { event, data } of parseSSE(complete)) {
          let payload
          try { payload = JSON.parse(data) } catch { continue }

          switch (event) {
            case 'agent_start':
              set(s => ({ currentAgentPath: [...s.currentAgentPath, payload.agent] }))
              break

            case 'tool_call':
              set(s => ({ currentToolCalls: [...s.currentToolCalls, payload] }))
              break

            case 'rag_context':
              set({ currentRagContext: payload.docs || [] })
              break

            case 'token':
              set(s => ({ streamingResponse: s.streamingResponse + (payload.text || '') }))
              break

            case 'done':
              finalMetadata = payload
              break

            case 'error':
              set({ error: payload.message, isLoading: false })
              break
          }
        }
      }

      // Commit the final assistant message
      const finalText = finalMetadata?.response || get().streamingResponse

      const assistantMsg = {
        role        : 'assistant',
        content     : finalText,
        id          : Date.now() + 1,
        intent      : finalMetadata?.intent      || '',
        agentPath   : finalMetadata?.agent_path  || get().currentAgentPath,
        toolCalls   : finalMetadata?.tool_calls  || get().currentToolCalls,
        ragContext  : finalMetadata?.rag_context || get().currentRagContext,
        language    : finalMetadata?.language    || 'en',
        docInsights : finalMetadata?.doc_insights || {},
      }

      set(s => ({
        messages         : [...s.messages, assistantMsg],
        streamingResponse: '',
        isLoading        : false,
        currentToolCalls : assistantMsg.toolCalls,
        currentAgentPath : assistantMsg.agentPath,
        currentRagContext: assistantMsg.ragContext,
        currentDocInsights: assistantMsg.docInsights,
      }))

    } catch (err) {
      set({
        isLoading        : false,
        streamingResponse: '',
        error            : err.message || 'Something went wrong. Please try again.',
      })
    }
  },

  // ── Upload document (with patient context) ──────────────────────────────
  uploadDocument: async (file) => {
    const { patientName, patientPhone } = get()
    const form = new FormData()
    form.append('file', file)
    if (patientName)  form.append('patient_name',  patientName)
    if (patientPhone) form.append('patient_phone', patientPhone)

    const resp = await fetch(`${API_BASE}/api/upload-document`, {
      method: 'POST',
      body  : form,
    })
    if (!resp.ok) throw new Error(`Upload failed: HTTP ${resp.status}`)
    return resp.json()
  },

  analyzeDocument: async (file) => {
    const { patientName, patientPhone } = get()
    const form = new FormData()
    form.append('file', file)
    if (patientName)  form.append('patient_name',  patientName)
    if (patientPhone) form.append('patient_phone', patientPhone)

    const resp = await fetch(`${API_BASE}/api/analyze-document`, {
      method: 'POST',
      body  : form,
    })
    if (!resp.ok) throw new Error(`Analysis failed: HTTP ${resp.status}`)
    return resp.json()
  },

  clearChat: () =>
    set({
      messages          : [],
      streamingResponse : '',
      currentToolCalls  : [],
      currentAgentPath  : [],
      currentRagContext : [],
      currentDocInsights: {},
      error             : null,
    }),

  resetAll: () =>
    set({
      patientName       : '',
      patientPhone      : '',
      onboardingDone    : false,
      messages          : [],
      streamingResponse : '',
      currentToolCalls  : [],
      currentAgentPath  : [],
      currentRagContext : [],
      currentDocInsights: {},
      error             : null,
      isLoading         : false,
    }),
}))
