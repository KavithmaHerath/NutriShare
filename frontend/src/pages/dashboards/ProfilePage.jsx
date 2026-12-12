
import { useEffect, useState } from 'react'
import {
  Save,
  UserRound,
  Building2,
  ShieldCheck,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'
import '../../styles/dashboards/ProfilePage.css'

// Roles that use organization information.
const organizationRoles = ['donor', 'charity']

// Create the correct form values from the saved user profile.
const createFormValues = (user) => ({
  name: user?.name || '',
  email: user?.email || '',
  phone: user?.phone || '',
  organizationName: user?.organizationName || '',
  address: user?.address || '',
  city: user?.city || '',
  district: user?.district || '',
})

// Friendly role names for the profile heading.
const roleLabels = {
  donor: 'Food Donor',
  charity: 'Charity Organization',
  volunteer: 'Volunteer',
  community_member: 'Community Member',
}

// Role-specific descriptions.
const profileDescriptions = {
  donor: 'Manage your personal and food donor organization information.',
  charity: 'Manage your personal and charity organization information.',
  volunteer: 'Manage your personal and contact information.',
  community_member: 'Manage your personal and contact information.',
}

const ProfilePage = () => {
  const { user, updateProfile } = useAuth()

  const [form, setForm] = useState(() => createFormValues(user))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const isOrganization = organizationRoles.includes(user?.role)

  // Update the form when the signed-in user information is loaded.
  useEffect(() => {
    setForm(createFormValues(user))
  }, [user])

  // Update form values and clear previous messages.
  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))

    setError('')
    setSuccess('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      // Every role can update these personal details.
      const profileDetails = {
        name: form.name.trim(),
        phone: form.phone.trim(),
      }

      // Only donors and charities can update organization information.
      if (isOrganization) {
        profileDetails.organizationName = form.organizationName.trim()
        profileDetails.address = form.address.trim()
        profileDetails.city = form.city.trim()
        profileDetails.district = form.district.trim()
      }

      // Email and role are deliberately not sent to the update endpoint.
      const updatedUser = await updateProfile(profileDetails)

      setForm(createFormValues(updatedUser))
      setSuccess('Your profile has been updated successfully.')
    } catch (err) {
      const validationErrors = err.response?.data?.errors

      setError(
        validationErrors?.[0]?.message ||
        err.response?.data?.message ||
        'Unable to update your profile. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="profile-page">

      {/* Profile heading */}
      <div className="profile-heading">
        <div className="profile-heading-icon">
          <UserRound size={22} />
        </div>

        <div>
          <p className="dashboard-section-label">ACCOUNT SETTINGS</p>

          <h2>Edit Profile</h2>

          <p>
            {profileDescriptions[user?.role] ||
              'Keep your account information up to date.'}
          </p>
        </div>
      </div>

      {/* Account role indicator */}
      <div className="profile-role-banner">
        <div className="profile-role-icon">
          {isOrganization ? (
            <Building2 size={18} />
          ) : (
            <UserRound size={18} />
          )}
        </div>

        <div>
          <span>ACCOUNT TYPE</span>
          <strong>{roleLabels[user?.role] || 'Member'}</strong>
        </div>

        <span className="profile-role-status">
          <ShieldCheck size={14} />
          {user?.accountStatus === 'suspended' ? 'Suspended' : 'Active'}
        </span>
      </div>

      {/* Feedback messages */}
      {error && (
        <div className="profile-alert profile-alert-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="profile-alert profile-alert-success" role="status">
          {success}
        </div>
      )}

      <form className="profile-card" onSubmit={handleSubmit}>

        {/* Personal information - all account types */}
        <div className="profile-section-heading">
          <h3>Personal information</h3>
          <p>
            Your basic account and contact information.
          </p>
        </div>

        <div className="profile-form-grid">

          <div className="profile-field">
            <label htmlFor="profile-name">Full name</label>

            <input
              id="profile-name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              maxLength={100}
              autoComplete="name"
              required
            />
          </div>

          <div className="profile-field">
            <label htmlFor="profile-email">Email address</label>

            <input
              id="profile-email"
              name="email"
              type="email"
              value={form.email}
              readOnly
              aria-describedby="profile-email-note"
            />

            <small id="profile-email-note">
              Email changes are currently disabled.
            </small>
          </div>

          <div className="profile-field">
            <label htmlFor="profile-phone">Phone number</label>

            <input
              id="profile-phone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              maxLength={30}
              autoComplete="tel"
              placeholder="Enter your phone number"
            />
          </div>
        </div>

        {/* Organization information - donor and charity only */}
        {isOrganization && (
          <>
            <div className="profile-section-divider" />

            <div className="profile-section-heading">
              <div className="profile-section-title">
                <Building2 size={18} />
                <h3>Organization information</h3>
              </div>

              <p>
                Your registered organization details.
              </p>
            </div>

            <div className="profile-form-grid">

              <div className="profile-field profile-field-full">
                <label htmlFor="profile-organization">
                  Organization name
                </label>

                <input
                  id="profile-organization"
                  name="organizationName"
                  type="text"
                  value={form.organizationName}
                  onChange={handleChange}
                  maxLength={150}
                  autoComplete="organization"
                  placeholder="Enter organization name"
                  required
                />
              </div>

              <div className="profile-field profile-field-full">
                <label htmlFor="profile-address">
                  Organization address
                </label>

                <input
                  id="profile-address"
                  name="address"
                  type="text"
                  value={form.address}
                  onChange={handleChange}
                  maxLength={255}
                  autoComplete="street-address"
                  placeholder="Enter organization address"
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-city">City</label>

                <input
                  id="profile-city"
                  name="city"
                  type="text"
                  value={form.city}
                  onChange={handleChange}
                  maxLength={100}
                  placeholder="Enter city"
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-district">District</label>

                <input
                  id="profile-district"
                  name="district"
                  type="text"
                  value={form.district}
                  onChange={handleChange}
                  maxLength={100}
                  placeholder="Enter district"
                />
              </div>
            </div>
          </>
        )}

        {/* Save changes */}
        <div className="profile-form-footer">
          <p>
            Your changes will be saved to your NutriShare account.
          </p>

          <button
            type="submit"
            className="profile-save-button"
            disabled={saving || !form.name.trim()}
          >
            <Save size={16} />

            <span>
              {saving ? 'Saving changes...' : 'Save Changes'}
            </span>
          </button>
        </div>
      </form>
    </section>
  )
}

export default ProfilePage
