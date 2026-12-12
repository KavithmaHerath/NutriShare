
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Info,
  MapPin,
  Package,
  Send,
  ShieldCheck,
  Building2,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import '../styles/pages/DonationDetailsPage.css'

const DonationDetailsPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [donation, setDonation] = useState(null)
  const [requestedQuantity, setRequestedQuantity] = useState('')
  const [message, setMessage] = useState('')

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [requestError, setRequestError] = useState('')
  const [success, setSuccess] = useState('')

  const isApprovedCharity =
    user?.role === 'charity' &&
    user?.verificationStatus === 'approved'

  const fetchDonation = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get(
        `/donation-requests/available/${id}`
      )

      setDonation(response.data.donation)
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load donation details.'
      )
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchDonation()
  }, [fetchDonation])

  const formatCategory = (value = '') =>
    value.replaceAll('_', ' ').replace(/\b\w/g, (char) =>
      char.toUpperCase()
    )

  const formatDate = (value) => {
    if (!value) return 'Not specified'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
      return 'Not specified'
    }

    return date.toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  const handleSubmitRequest = async (event) => {
    event.preventDefault()

    setRequestError('')
    setSuccess('')

    const quantity = Number(requestedQuantity)

    if (!Number.isFinite(quantity) || quantity < 0.1) {
      setRequestError('Please enter a quantity of at least 0.1.')
      return
    }

    if (quantity > Number(donation.quantity)) {
      setRequestError(
        `The requested quantity cannot exceed ${donation.quantity} ${donation.unit}.`
      )
      return
    }

    try {
      setSubmitting(true)

      const response = await api.post('/donation-requests', {
        donationId: donation.id,
        requestedQuantity: quantity,
        message: message.trim(),
      })

      setSuccess(
        response.data.message ||
          'Your donation request has been submitted.'
      )

      setRequestedQuantity('')
      setMessage('')
    } catch (err) {
      setRequestError(
        err.response?.data?.message ||
          'Unable to submit your request. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <main className="donation-details-page">
        <div className="donation-details-container">
          <div className="donation-loading-card" aria-live="polite">
            <div className="donation-loading-icon">
              <Package size={27} />
            </div>
            <div className="donation-skeleton donation-skeleton-title" />
            <div className="donation-skeleton" />
            <div className="donation-skeleton donation-skeleton-short" />
            <p>Loading donation details...</p>
          </div>
        </div>
      </main>
    )
  }

  if (error || !donation) {
    return (
      <main className="donation-details-page">
        <div className="donation-details-container">
          <div className="donation-error-card">
            <div className="donation-error-icon">
              <Info size={25} />
            </div>

            <span className="donation-eyebrow">
              Donation details
            </span>

            <h1>Donation unavailable</h1>

            <p>
              {error || 'This donation could not be found.'}
            </p>

            <Link
              to="/discover-food"
              className="donation-primary-button donation-error-button"
            >
              <ArrowLeft size={17} />
              Back to food discovery
            </Link>
          </div>
        </div>
      </main>
    )
  }

  const donorName =
    donation.donor?.organizationName ||
    donation.donor?.name ||
    'NutriShare donor'

  return (
    <main className="donation-details-page">
      <div className="donation-details-container">

        {/* Page navigation */}
        <Link to="/discover-food" className="donation-back-link">
          <ArrowLeft size={17} />
          <span>Back to food discovery</span>
        </Link>

        {/* Donation overview */}
        <article className="donation-detail-card">

          <div className="donation-detail-topline">
            <span className="donation-category">
              <Package size={14} />
              {formatCategory(donation.foodCategory)}
            </span>

            <span className="donation-availability">
              <span className="donation-status-dot" />
              Available for request
            </span>
          </div>

          <div className="donation-heading">
            <span className="donation-eyebrow">
              Food donation
            </span>

            <h1>{donation.title}</h1>

            <p className="donation-description">
              {donation.description ||
                'Fresh surplus food shared through the NutriShare community.'}
            </p>
          </div>

          {/* Key donation information */}
          <div className="donation-highlight">
            <div className="donation-highlight-icon">
              <Package size={23} />
            </div>

            <div>
              <span>Available quantity</span>
              <strong>
                {donation.quantity} {donation.unit}
              </strong>
            </div>
          </div>

          <div className="donation-information">
            <div className="donation-section-heading">
              <div>
                <span className="donation-eyebrow">
                  At a glance
                </span>
                <h2>Donation information</h2>
              </div>
            </div>

            <div className="donation-information-grid">
              <div className="donation-info-item">
                <div className="donation-info-icon">
                  <MapPin size={19} />
                </div>

                <div>
                  <span>Location</span>
                  <strong>
                    {[donation.city, donation.district]
                      .filter(Boolean)
                      .join(', ') || 'Not specified'}
                  </strong>
                </div>
              </div>

              <div className="donation-info-item">
                <div className="donation-info-icon">
                  <CalendarDays size={19} />
                </div>

                <div>
                  <span>Expiry date</span>
                  <strong>{formatDate(donation.expiryDate)}</strong>
                </div>
              </div>

              <div className="donation-info-item">
                <div className="donation-info-icon">
                  <Building2 size={19} />
                </div>

                <div>
                  <span>Donated by</span>
                  <strong>{donorName}</strong>
                </div>
              </div>

              <div className="donation-info-item">
                <div className="donation-info-icon">
                  <Clock3 size={19} />
                </div>

                <div>
                  <span>Current status</span>
                  <strong className="donation-status-text">
                    Available
                  </strong>
                </div>
              </div>
            </div>
          </div>

          <div className="donation-pickup-note">
            <ShieldCheck size={20} />

            <p>
              Pickup arrangements and contact details are shared
              through the appropriate request and approval process.
            </p>
          </div>
        </article>

        {/* Request form for approved charities */}
        {isApprovedCharity && (
          <section className="donation-request-card">
            <div className="donation-request-heading">
              <div>
                <span className="donation-eyebrow">
                  For approved charity organizations
                </span>
                <h2>Request this donation</h2>
                <p>
                  Tell the donor how much food your organization needs.
                  They will review your request before confirming it.
                </p>
              </div>

              <div className="donation-request-heading-icon">
                <Send size={23} />
              </div>
            </div>

            {success && (
              <div
                role="status"
                className="donation-form-message donation-success"
              >
                <CheckCircle2 size={20} />

                <div>
                  <strong>Request submitted</strong>
                  <p>{success}</p>

                  <Link to="/dashboard/charity/requests">
                    View my requests
                  </Link>
                </div>
              </div>
            )}

            {requestError && (
              <div
                role="alert"
                className="donation-form-message donation-form-error"
              >
                <Info size={19} />
                <p>{requestError}</p>
              </div>
            )}

            <form
              onSubmit={handleSubmitRequest}
              className="donation-request-form"
            >
              <div className="donation-form-field">
                <label htmlFor="requestedQuantity">
                  Requested quantity
                  <span>({donation.unit})</span>
                </label>

                <input
                  id="requestedQuantity"
                  type="number"
                  min="0.1"
                  max={donation.quantity}
                  step="0.01"
                  required
                  value={requestedQuantity}
                  onChange={(event) =>
                    setRequestedQuantity(event.target.value)
                  }
                  placeholder={`Maximum ${donation.quantity}`}
                />

                <p className="donation-field-hint">
                  Available: {donation.quantity} {donation.unit}
                </p>
              </div>

              <div className="donation-form-field">
                <label htmlFor="requestMessage">
                  Message to donor
                  <span>Optional</span>
                </label>

                <textarea
                  id="requestMessage"
                  rows="4"
                  maxLength="500"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Briefly explain how your organization plans to use this donation."
                />

                <p className="donation-character-count">
                  {message.length}/500
                </p>
              </div>

              <div className="donation-form-footer">
                <p>
                  Your request will be sent to the donor for review.
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  className="donation-primary-button"
                >
                  {submitting ? (
                    'Submitting request...'
                  ) : (
                    <>
                      Submit request
                      <Send size={16} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Account eligibility messages */}
        {user?.role === 'charity' &&
          user?.verificationStatus !== 'approved' && (
            <div className="donation-notice donation-notice-warning">
              <Info size={20} />

              <div>
                <strong>Account approval required</strong>
                <p>
                  Your charity account must be approved by an
                  administrator before you can request donations.
                </p>
              </div>
            </div>
          )}

        {user?.role !== 'charity' && (
          <div className="donation-notice">
            <Info size={20} />

            <div>
              <strong>Interested in this donation?</strong>
              <p>
                Donation requests can currently be submitted by
                approved charity organizations. You can continue
                browsing available donations.
              </p>
            </div>
          </div>
        )}

        {/* More donations */}
        <div className="donation-more-link">
          <button
            type="button"
            onClick={() => navigate('/discover-food')}
          >
            Browse more donations
            <ArrowLeft size={16} />
          </button>
        </div>
      </div>
    </main>
  )
}

export default DonationDetailsPage
