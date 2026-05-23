/**
 * Thin axios client kept for direct REST calls (slots, appointment CRUD, KB stats).
 * Streaming chat is handled via native fetch in chatStore.js.
 */
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 60000,
})

export const appointmentAPI = {
  fetchSlots: (department, date)  => api.post('/api/appointments/slots', { department, date }),
  book      : (data)              => api.post('/api/appointments/book', data),
  cancel    : (appointment_id, reason) => api.post('/api/appointments/cancel', { appointment_id, reason }),
  modify    : (data)              => api.post('/api/appointments/modify', data),
  getByPhone: (phone)             => api.get(`/api/appointments/${phone}`),
}

export const knowledgeAPI = {
  stats : ()      => api.get('/api/knowledge/stats'),
  search: (query) => api.post('/api/knowledge/search', { query }),
}

export const patientAPI = {
  getDocuments: (phone) => api.get(`/api/patients/${phone}/documents`),
}

export default api
