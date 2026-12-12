import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Leaf,
  LockKeyhole,
  ShieldCheck,
} from 'lucide-react'

import api from '../services/api'
import "../styles/pages/AuthRecovery.css";

const ResetPasswordPage = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const resetToken = location.state?.resetToken

  const [form, setForm] = useState({
    password: '',
    confirmPassword: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')

    if (!resetToken) {
      setError(
        'Your password reset session is missing. Please start the recovery process again.'
      )
      return
    }

    if (form.password.length < 8) {
      setError('Your new password must contain at least 8 characters.')
      return
    }

    if (form.password.length > 128) {
      setError('Your password must be 128 characters or fewer.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setLoading(true)

    try {
      await api.post('/auth/reset-password', {
        resetToken,
        password: form.password,
      })

      navigate('/login', {
        replace: true,
        state: {
          passwordResetSuccess: true,
        },
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to reset your password. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="recovery-card">
        <Link to="/" className="recovery-brand">
          <span className="recovery-brand-icon">
            <Leaf size={22} />
          </span>
          <span>nutri<span>share</span></span>
        </Link>

        <div className="recovery-icon">
          <LockKeyhole size={25} />
        </div>

        <div className="recovery-heading">
          <span className="auth-eyebrow">CREATE NEW PASSWORD</span>

          <h1>Secure your account.</h1>

          <p>
            Choose a new password for your NutriShare account.
            Enter it again to confirm.
          </p>
        </div>

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="new-password">New password</label>

            <div className="auth-password-wrap">
              <input
                id="new-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your new password"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                value={form.password}
                onChange={handleChange}
                required
              />

              <button
                type="button"
                className="auth-password-toggle"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="confirm-password">Confirm new password</label>

            <div className="auth-password-wrap">
              <input
                id="confirm-password"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Enter your new password again"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                value={form.confirmPassword}
                onChange={handleChange}
                required
              />

              <button
                type="button"
                className="auth-password-toggle"
                onClick={() =>
                  setShowConfirmPassword((value) => !value)
                }
                aria-label={
                  showConfirmPassword
                    ? 'Hide confirm password'
                    : 'Show confirm password'
                }
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <p className="recovery-password-hint">
            Use at least 8 characters. Both password fields must match.
          </p>

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            <span>
              {loading ? 'Updating password...' : 'Save new password'}
            </span>
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="recovery-security">
          <ShieldCheck size={17} />
          <span>
            Your new password is securely hashed before being saved.
          </span>
        </div>

        <div className="recovery-back">
          <Link to="/login">
            <ArrowLeft size={16} />
            Back to sign in
          </Link>
        </div>
      </div>
    </main>
  )
}

export default ResetPasswordPage