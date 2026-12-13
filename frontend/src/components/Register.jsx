
import { useState } from 'react'
import { Check, User, Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { supabase } from '../supabase'
import './Auth.css'

function Register({ onSwitchToLogin }) {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  async function handleRegister(e) {
    e.preventDefault()
    setMessage('')
    setSuccess(false)

    if (!fullName.trim()) {
      setMessage('Full name is required.')
      return
    }

    if (password.length < 8) {
      setMessage('Password must contain at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setMessage('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName.trim()
          }
        }
      })

      if (error) {
        setMessage(error.message)
      } else if (data.session) {
        setSuccess(true)
        setMessage('Registration successful!')
      } else {
        setSuccess(true)
        setMessage('Please check your email to confirm registration.')
      }
    } catch {
      setMessage('Registration failed. Please try again.')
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
            <h1>Create an account</h1>
            <p>Start organizing your tasks today.</p>
          </div>

          <form className="auth-form" onSubmit={handleRegister}>

            <div className="auth-field">
              <label htmlFor="register-name">Full name</label>

              <div className="auth-input-wrapper">
                <User size={19} className="auth-input-icon" />

                <input
                  id="register-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  autoComplete="name"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="register-email">Email address</label>

              <div className="auth-input-wrapper">
                <Mail size={19} className="auth-input-icon" />

                <input
                  id="register-email"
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
              <label htmlFor="register-password">Password</label>

              <div className="auth-input-wrapper">
                <Lock size={19} className="auth-input-icon" />

                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={8}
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

              <span className="auth-hint">
                Must contain at least 8 characters.
              </span>
            </div>

            <div className="auth-field">
              <label htmlFor="register-confirm">
                Confirm password
              </label>

              <div className="auth-input-wrapper">
                <Lock size={19} className="auth-input-icon" />

                <input
                  id="register-confirm"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="auth-password-toggle"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                >
                  {showConfirmPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>
              </div>
            </div>

            {message && (
              <div
                className={success ? 'auth-success' : 'auth-error'}
                role={success ? 'status' : 'alert'}
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>

          </form>

          <p className="auth-switch">
            Already have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToLogin}
            >
              Sign in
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

export default Register
