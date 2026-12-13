
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import Login from './components/Login'
import Register from './components/Register'
import Dashboard from './components/Dashboard'
import './App.css'

function App() {
  const [session, setSession] = useState(null)
  const [isRegister, setIsRegister] = useState(false)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error) setMessage(error.message)
      setSession(data.session)
      setLoading(false)
    })

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((event, session) => {
        setSession(session)
        setLoading(false)

        if (event === 'SIGNED_OUT') {
          setIsRegister(false)
        }
      })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  if (loading) {
    return <p>Loading...</p>
  }

  if (!session) {
    return (
      <>
        {message && <p>{message}</p>}

        {isRegister ? (
          <Register
            onSwitchToLogin={() => setIsRegister(false)}
          />
        ) : (
          <Login
            onSwitchToRegister={() => setIsRegister(true)}
          />
        )}
      </>
    )
  }

  return <Dashboard user={session.user} />
}

export default App
