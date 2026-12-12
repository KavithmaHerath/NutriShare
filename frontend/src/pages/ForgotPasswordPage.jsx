
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  LockKeyhole,
  Mail,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import '../styles/pages/AuthRecovery.css'

function ForgotPasswordPage() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [step, setStep] = useState('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [recoveryCode, setRecoveryCode] = useState('')
  const [showCodePopup, setShowCodePopup] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleGenerateCode = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }

    try {
      setLoading(true)

      const response = await api.post('/auth/forgot-password', {
        email: email.trim(),
      })

      const generatedCode = response.data?.recoveryCode

      setMessage(
        response.data?.message ||
          'If an account exists with this email, a recovery code has been generated.'
      )

      if (generatedCode) {
        setRecoveryCode(String(generatedCode))
        setShowCodePopup(true)
      } else {
        setStep('code')
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to generate a recovery code. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyCode = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!/^\d{6}$/.test(code.trim())) {
      setError('Please enter the 6-digit recovery code.')
      return
    }

    try {
      setLoading(true)

      const response = await api.post('/auth/verify-reset-code', {
        email: email.trim(),
        code: code.trim(),
      })

      const resetToken = response.data?.resetToken

      if (!resetToken) {
        throw new Error('The server did not return a reset token.')
      }

      navigate('/reset-password', {
        state: {
          email: email.trim(),
          resetToken,
        },
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          'Invalid or expired recovery code. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const closeCodePopup = () => {
    setShowCodePopup(false)
    setStep('code')
    setMessage('Enter the recovery code shown above.')
  }

  return (
    <main className="auth-page">
      <section className="recovery-card">
        <Link to="/" className="recovery-brand">
          <span className="recovery-brand-icon">
            <LockKeyhole size={20} />
          </span>
          <span>
            Nutri<span>Share</span>
          </span>
        </Link>

        <div className="recovery-icon">
          {step === 'email' ? (
            <Mail size={25} />
          ) : (
            <KeyRound size={25} />
          )}
        </div>

        <div className="recovery-heading">
          <h1>
            {step === 'email'
              ? 'Forgot your password?'
              : 'Enter your recovery code'}
          </h1>

          <p>
            {step === 'email'
              ? 'Enter the email address connected to your NutriShare account. We will generate a recovery code for you.'
              : `Enter the 6-digit recovery code generated for ${email}.`}
          </p>
        </div>

        {message && (
          <div className="recovery-success" role="status">
            {message}
          </div>
        )}

        {error && (
          <div className="recovery-error" role="alert">
            {error}
          </div>
        )}

        {step === 'email' ? (
          <form onSubmit={handleGenerateCode}>
            <div className="auth-field">
              <label htmlFor="recovery-email">Email address</label>
              <input
                id="recovery-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? 'Generating code...' : 'Generate recovery code'}
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyCode}>
            <div className="auth-field">
              <label htmlFor="recovery-code">6-digit recovery code</label>
              <input
                id="recovery-code"
                type="text"
                inputMode="numeric"
                placeholder="Enter 6-digit code"
                value={code}
                onChange={(event) =>
                  setCode(event.target.value.replace(/\D/g, '').slice(0, 6))
                }
                maxLength={6}
                autoComplete="one-time-code"
                required
              />
            </div>

            <p className="recovery-expiry">
              Your recovery code expires after 10 minutes.
            </p>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? 'Verifying...' : 'Verify recovery code'}
              {!loading && <ArrowRight size={17} />}
            </button>

            <button
              type="button"
              className="recovery-secondary-button"
              onClick={() => {
                setStep('email')
                setCode('')
                setError('')
                setMessage('')
              }}
            >
              <ArrowLeft size={15} />
              Use a different email
            </button>
          </form>
        )}

        <div className="recovery-instruction">
          <ShieldCheck size={18} />
          <p>
            Your recovery code is temporary. Never share it with anyone.
            It can only be used to verify your password reset request.
          </p>
        </div>

        <div className="recovery-security">
          <ShieldCheck size={17} />
          <span>
            Your account security matters. Choose a new password that
            you do not use on other websites.
          </span>
        </div>

        <div className="recovery-back">
          <Link to="/login">
            <ArrowLeft size={15} />
            Back to login
          </Link>
        </div>
      </section>

      {showCodePopup && (
        <div
          className="recovery-modal-overlay"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeCodePopup()
            }
          }}
        >
          <section
            className="recovery-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="recovery-modal-title"
          >
            <button
              type="button"
              className="recovery-modal-close"
              onClick={closeCodePopup}
              aria-label="Close popup"
            >
              <X size={19} />
            </button>

            <div className="recovery-modal-icon">
              <CheckCircle2 size={27} />
            </div>

            <h2 id="recovery-modal-title">Your recovery code is ready</h2>

            <p className="recovery-modal-description">
              Use this 6-digit code to verify your password reset request.
            </p>

            <div className="recovery-code-box">
              <span className="recovery-code">{recoveryCode}</span>
            </div>

            <p className="recovery-modal-expiry">
              This code expires in 10 minutes.
            </p>

            <button
              type="button"
              className="recovery-modal-button"
              onClick={closeCodePopup}
            >
              Continue to verification
              <ArrowRight size={16} />
            </button>
          </section>
        </div>
      )}
    </main>
  )
}

export default ForgotPasswordPage
