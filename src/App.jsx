import './styles/global.css'
import Sidebar from './components/Sidebar'
import ChatInterface from './components/ChatInterface'
import OnboardingModal from './components/OnboardingModal'

export default function App() {
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <OnboardingModal />
      <Sidebar />
      <ChatInterface />
    </div>
  )
}
