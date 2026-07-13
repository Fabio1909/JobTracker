import { useEffect, useState } from 'react'
import { checkHealth } from './api/system'

function App() {
  const [status, setStatus] = useState<'checking' | 'ok' | 'unreachable'>('checking')

  useEffect(() => {
    checkHealth()
      .then(() => setStatus('ok'))
      .catch(() => setStatus('unreachable'))
  }, [])

  return (
    <div className="flex min-h-screen items-center justify-center bg-white text-gray-900">
      <p className="text-lg">API: {status}</p>
    </div>
  )
}

export default App
