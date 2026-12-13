
import { useState } from 'react'
import { Check, Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { supabase } from '../supabase'
import './Auth.css'

function Login({ onSwitchToRegister }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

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
      }
    } catch {
      setMessage('Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-wrapper">

        <div className="auth-logo">
          <div className="auth-logo-icon">
            <Check size={26} />
          </div>

          <span>
            task<span className="auth-logo-blue">flow</span>
          </span>
        </div>

        <div className="auth-card">

          <div className="auth-heading">
            <h1>Welcome back</h1>
            <p>Sign in to manage your tasks.</p>
          </div>

          <form className="auth-form" onSubmit={handleLogin}>

            <div className="auth-field">
              <label htmlFor="login-email">Email address</label>

              <div className="auth-input-wrapper">
                <Mail size={19} className="auth-input-icon" />

                <input
                  id="login-email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="login-password">Password</label>

              <div className="auth-input-wrapper">
                <Lock size={19} className="auth-input-icon" />

                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="auth-password-toggle"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>
              </div>
            </div>

            {message && (
              <div className="auth-error" role="alert">
                {message}
              </div>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>

          </form>

          <p className="auth-switch">
            Don't have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToRegister}
            >
              Create an account
            </button>
          </p>

        </div>

        <p className="auth-footer">
          Stay organized. Stay productive.
        </p>

      </div>
    </div>
  )
}

export default Login
