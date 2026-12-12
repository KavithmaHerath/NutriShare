
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Eye,
  EyeOff,
  Leaf,
  Users,
  Store,
  HandHeart,
  Truck,
  ShieldCheck,
  Building2,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import { getDashboardPath } from '../utils/dashboardPaths'

import '../styles/pages/LoginPage.css'
import '../styles/pages/RegisterPage.css'

// Public account types supported by the backend.
const roleOptions = [
  {
    value: 'community_member',
    label: 'Community Member',
    description: 'Discover available food and food-sharing opportunities.',
    icon: Users,
  },
  {
    value: 'donor',
    label: 'Food Donor',
    description: 'Share surplus food from your organization.',
    icon: Store,
  },
  {
    value: 'charity',
    label: 'Charity Organization',
    description: 'Request food for your organization.',
    icon: HandHeart,
  },
  {
    value: 'volunteer',
    label: 'Volunteer',
    description: 'Support food collection and redistribution.',
    icon: Truck,
  },
]

// Only donors and charities require organization details.
const organizationRoles = ['donor', 'charity']

const RegisterPage = () => {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'community_member',
    phone: '',
    organizationName: '',
    address: '',
    city: '',
    district: '',
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const isOrganization = organizationRoles.includes(form.role)

  const selectedRole = roleOptions.find(
    (option) => option.value === form.role
  )

  // Update a form field when the user types or changes account type.
  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))

    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (form.password.length < 8) {
      setError('Your password must contain at least 8 characters.')
      return
    }

    if (!form.name.trim()) {
      setError('Please enter your full name.')
      return
    }

    if (isOrganization && !form.organizationName.trim()) {
      setError('Please enter your organization name.')
      return
    }

    setLoading(true)

    try {
      // Send only fields relevant to the selected account type.
      const registrationDetails = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        phone: form.phone.trim(),
        organizationName: isOrganization
          ? form.organizationName.trim()
          : '',
        address: isOrganization ? form.address.trim() : '',
        city: isOrganization ? form.city.trim() : '',
        district: isOrganization ? form.district.trim() : '',
      }

      const registeredUser = await register(registrationDetails)

      navigate(getDashboardPath(registeredUser.role), {
        replace: true,
      })
    } catch (err) {
      const validationErrors = err.response?.data?.errors

      setError(
        validationErrors?.[0]?.message ||
        err.response?.data?.message ||
        'Unable to create your account. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page register-page">
      <div className="auth-layout register-layout">

        {/* Introduction panel */}
        <section className="auth-visual register-visual">
          <div className="auth-visual-decoration auth-decoration-one" />
          <div className="auth-visual-decoration auth-decoration-two" />

          <Link to="/" className="auth-visual-brand">
            <span className="auth-visual-brand-icon">
              <Leaf size={21} />
            </span>

            <span>
              nutri<span>share</span>
            </span>
          </Link>

          <div className="auth-visual-content">
            <span className="auth-visual-eyebrow">
              THERE'S A PLACE FOR YOU HERE
            </span>

            <h2>
              Better things
              <br />
              happen when
              <br />
              we <span>share.</span>
            </h2>

            <p>
              Join a growing community of people helping good food
              reach the places where it can make a difference.
            </p>

            <div className="register-benefit-list">
              <div>
                <span><Store size={18} /></span>
                <p>Share surplus food</p>
              </div>

              <div>
                <span><HandHeart size={18} /></span>
                <p>Support local organizations</p>
              </div>

              <div>
                <span><Users size={18} /></span>
                <p>Build stronger communities</p>
              </div>
            </div>
          </div>

          <div className="auth-visual-footer">
            <span>Every contribution matters.</span>
            <span>NutriShare community network</span>
          </div>
        </section>

        {/* Registration form */}
        <section className="auth-panel register-panel">
          <div className="auth-panel-inner register-panel-inner">

            <div className="auth-mobile-brand">
              <span className="auth-brand-mark">
                <Leaf size={22} />
              </span>

              <span>
                nutri<span>share</span>
              </span>
            </div>

            <div className="auth-heading">
              <span className="auth-eyebrow">JOIN OUR COMMUNITY</span>

              <h1>Create your account.</h1>

              <p className="auth-description">
                Choose your account type and complete the relevant details.
              </p>
            </div>

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="auth-form register-form"
            >
              {/* Account type */}
              <div className="auth-field">
                <label htmlFor="role">
                  Account type
                </label>

                <div className="register-role-select-wrap">
                  <select
                    id="role"
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    required
                  >
                    {roleOptions.map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <p className="register-role-description">
                  {selectedRole?.description}
                </p>
              </div>

              {/* Personal information - all account types */}
              <div className="register-fields-grid">

                <div className="auth-field register-field-full">
                  <label htmlFor="name">Full name</label>

                  <input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={handleChange}
                    autoComplete="name"
                    maxLength="100"
                    required
                  />
                </div>

                <div className="auth-field register-field-full">
                  <label htmlFor="registerEmail">Email address</label>

                  <input
                    id="registerEmail"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                  />
                </div>

                <div className="auth-field register-field-full">
                  <label htmlFor="phone">Phone number</label>

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="Enter your phone number"
                    value={form.phone}
                    onChange={handleChange}
                    autoComplete="tel"
                    maxLength="30"
                  />
                </div>

                {/* Organization information - donors and charities only */}
                {isOrganization && (
                  <>
                    <div className="register-conditional-heading">
                      <Building2 size={17} />
                      <span>Organization information</span>
                    </div>

                    <div className="auth-field register-field-full">
                      <label htmlFor="organizationName">
                        Organization name
                      </label>

                      <input
                        id="organizationName"
                        name="organizationName"
                        type="text"
                        placeholder="Enter organization name"
                        value={form.organizationName}
                        onChange={handleChange}
                        maxLength="150"
                        required
                      />
                    </div>

                    <div className="auth-field register-field-full">
                      <label htmlFor="address">
                        Organization address
                      </label>

                      <input
                        id="address"
                        name="address"
                        type="text"
                        placeholder="Enter organization address"
                        value={form.address}
                        onChange={handleChange}
                        maxLength="255"
                      />
                    </div>

                    <div className="auth-field">
                      <label htmlFor="city">City</label>

                      <input
                        id="city"
                        name="city"
                        type="text"
                        placeholder="City"
                        value={form.city}
                        onChange={handleChange}
                        maxLength="100"
                      />
                    </div>

                    <div className="auth-field">
                      <label htmlFor="district">District</label>

                      <input
                        id="district"
                        name="district"
                        type="text"
                        placeholder="District"
                        value={form.district}
                        onChange={handleChange}
                        maxLength="100"
                      />
                    </div>

                    <div className="verification-note register-field-full">
                      <ShieldCheck size={17} />

                      <p>
                        Organization accounts require verification
                        before accessing donation or request features.
                      </p>
                    </div>
                  </>
                )}

                {/* Password - all account types */}
                <div className="auth-field register-field-full">
                  <label htmlFor="registerPassword">Password</label>

                  <div className="auth-password-wrap">
                    <input
                      id="registerPassword"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Create a password"
                      value={form.password}
                      onChange={handleChange}
                      autoComplete="new-password"
                      minLength="8"
                      maxLength="128"
                      required
                    />

                    <button
                      type="button"
                      className="auth-password-toggle"
                      onClick={() =>
                        setShowPassword((value) => !value)
                      }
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

                  <p className="auth-field-hint">
                    Use at least 8 characters.
                  </p>
                </div>
              </div>

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                <span>
                  {loading
                    ? 'Creating your account...'
                    : 'Create my account'}
                </span>

                {!loading && <ArrowRight size={18} />}
              </button>
            </form>

            <p className="auth-switch">
              Already have an account?
              <Link to="/login"> Sign in</Link>
            </p>

            <div className="auth-security-note">
              <ShieldCheck size={17} />

              <span>
                Administrator accounts are created separately and
                cannot be registered through this form.
              </span>
            </div>

          </div>
        </section>
      </div>
    </main>
  )
}

export default RegisterPage
