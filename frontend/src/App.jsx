import { useEffect, useState } from 'react'
import { supabase } from './supabase'

function App() {
  const [message, setMessage] = useState('Connecting...')

  useEffect(() => {
    async function testConnection() {
      const { error } = await supabase.auth.getSession()

      if (error) {
        setMessage('Connection error: ' + error.message)
      } else {
        setMessage('Supabase client initialized!')
      }
    }

    testConnection()
  }, [])

  return (
    <div>
      <h1>Taskflow</h1>
      <p>{message}</p>
    </div>
  )
}

export default App