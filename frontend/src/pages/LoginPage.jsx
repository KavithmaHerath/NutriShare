import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Eye,
  EyeOff,
  Leaf,
  ShieldCheck,
  HeartHandshake,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import { getDashboardPath } from '../utils/dashboardPaths'
import '../styles/pages/LoginPage.css'
import "../styles/pages/AuthRecovery.css";

const LoginPage = () => {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [form, setForm] = useState({
    email: '',
    password: '',
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const passwordResetSuccess =
    location.state?.passwordResetSuccess === true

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
    setLoading(true)

    try {
      const loggedInUser = await login(form)

      navigate(getDashboardPath(loggedInUser.role), {
        replace: true,
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to log in. Please check your details and try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-layout">

        {/* Visual introduction */}
        <section className="auth-visual">
          <div className="auth-visual-decoration auth-decoration-one" />
          <div className="auth-visual-decoration auth-decoration-two" />

          <Link to="/" className="auth-visual-brand">
            <span className="auth-visual-brand-icon">
              <Leaf size={21} />
            </span>
            <span>nutri<span>share</span></span>
          </Link>

          <div className="auth-visual-content">
            <span className="auth-visual-eyebrow">
              GOOD FOOD. SHARED PURPOSE.
            </span>

            <h2>
              A little sharing
              <br />
              goes a <span>long way.</span>
            </h2>

            <p>
              Connect with people and organizations working together
              to make surplus food more valuable to the community.
            </p>

            <div className="auth-visual-note">
              <span className="auth-note-icon">
                <HeartHandshake size={21} />
              </span>

              <div>
                <strong>One community, many ways to help.</strong>
                <span>
                  Donate, discover, support and make a difference.
                </span>
              </div>
            </div>
          </div>

          <div className="auth-visual-footer">
            <span>Less waste, more good.</span>
            <span>NutriShare community network</span>
          </div>
        </section>

        {/* Login form */}
        <section className="auth-panel">
          <div className="auth-panel-inner">

            <div className="auth-mobile-brand">
              <span className="auth-brand-mark">
                <Leaf size={22} />
              </span>
              <span>nutri<span>share</span></span>
            </div>

            <div className="auth-heading">
              <span className="auth-eyebrow">WELCOME BACK</span>

              <h1>Good to have you back.</h1>

              <p className="auth-description">
                Sign in to your account to continue where you left off.
              </p>
            </div>

            {passwordResetSuccess && (
              <div className="recovery-success" role="status">
                Your password has been changed successfully.
                You can now sign in using your new password.
              </div>
            )}

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="auth-field">
                <label htmlFor="email">Email address</label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="auth-field">
                <div className="auth-label-row">
                  <label htmlFor="password">Password</label>

                  <Link
                    to="/forgot-password"
                    className="auth-forgot-link"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="auth-password-wrap">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                <span>
                  {loading ? 'Signing in...' : 'Sign in to NutriShare'}
                </span>

                {!loading && <ArrowRight size={18} />}
              </button>
            </form>

            <p className="auth-switch">
              New to NutriShare?
              <Link to="/register"> Create an account</Link>
            </p>

            <div className="auth-security-note">
              <ShieldCheck size={17} />
              <span>
                Your account is protected. We only use your details
                to provide your NutriShare experience.
              </span>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

export default LoginPage