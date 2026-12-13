
import { useState } from 'react'
import { supabase } from '../supabase'

function Login({ onSwitchToRegister }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e) {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) {
        setMessage(error.message)
      } else {
        setMessage('Login successful!')
      }
    } catch {
      setMessage('Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <h1>Taskflow</h1>
      <h2>Welcome back</h2>
      <p>Sign in to manage your tasks.</p>

      <form onSubmit={handleLogin}>
        <label>Email address</label>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      {message && <p>{message}</p>}

      <p>
        Don't have an account?{' '}
        <button type="button" onClick={onSwitchToRegister}>
          Create an account
        </button>
      </p>
    </div>
  )
}

export default Login
