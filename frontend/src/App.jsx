
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import Login from './components/Login'
import Register from './components/Register'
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
      supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session)
        setLoading(false)
      })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  async function handleLogout() {
    setMessage('')
    const { error } = await supabase.auth.signOut()

    if (error) {
      setMessage(error.message)
    } else {
      setIsRegister(false)
    }
  }

  if (loading) {
    return <p>Loading...</p>
  }

  if (!session) {
    return isRegister ? (
      <Register
        onSwitchToLogin={() => setIsRegister(false)}
      />
    ) : (
      <Login
        onSwitchToRegister={() => setIsRegister(true)}
      />
    )
  }

  const fullName =
    session.user.user_metadata?.full_name || 'User'

  const firstName = fullName.split(' ')[0]

  return (
    <div className="dashboard">
      <h1>Taskflow</h1>
      <h2>Welcome, {firstName}!</h2>
      <p>{session.user.email}</p>

      <button onClick={handleLogout}>
        Sign out
      </button>

      {message && <p>{message}</p>}
    </div>
  )
}

export default App
