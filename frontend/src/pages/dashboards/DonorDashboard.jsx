import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Package, Inbox, RefreshCw } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import DashboardOverview from '../../components/DashboardOverview'
import api from '../../services/api'
import '../../styles/dashboards/DonorDashboard.css'

// Keep the dashboard status labels consistent across the overview.
const formatStatus = (status) => {
  if (!status) return 'Unknown'
  return status.charAt(0).toUpperCase() + status.slice(1)
}

const formatDate = (date) => {
  if (!date) return 'Date unavailable'

  const parsedDate = new Date(date)
  if (Number.isNaN(parsedDate.getTime())) return 'Date unavailable'

  return parsedDate.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const DonorDashboard = () => {
  const { user } = useAuth()

  // Statistics come from the existing donor statistics endpoint.
  const [stats, setStats] = useState({
    totalDonations: 0,
    availableDonations: 0,
    unavailableDonations: 0,
    expiredDonations: 0,
  })

  // These lists use the existing donation and received-request endpoints.
  const [recentDonations, setRecentDonations] = useState([])
  const [receivedRequests, setReceivedRequests] = useState([])

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  const fetchDashboardData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }

    setError('')

    try {
      // Load each existing endpoint independently. A failure in one section
      // should not prevent the other dashboard information from appearing.
      const results = await Promise.allSettled([
        api.get('/donations/my/stats'),
        api.get('/donations/my'),
        api.get('/donation-requests/mine/received'),
      ])

      const [statsResult, donationsResult, requestsResult] = results
      const errors = []

      if (statsResult.status === 'fulfilled') {
        setStats((current) => ({
          ...current,
          ...(statsResult.value.data.stats || {}),
        }))
      } else {
        errors.push(
          statsResult.reason?.response?.data?.message ||
          'Donation statistics could not be loaded.'
        )
      }

      if (donationsResult.status === 'fulfilled') {
        const donations = donationsResult.value.data.donations || []
        setRecentDonations(
          [...donations]
            .sort(
              (a, b) =>
                new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
            )
            .slice(0, 4)
        )
      } else {
        errors.push(
          donationsResult.reason?.response?.data?.message ||
          'Your donation listings could not be loaded.'
        )
      }

      if (requestsResult.status === 'fulfilled') {
        setReceivedRequests(requestsResult.value.data.requests || [])
      } else {
        errors.push(
          requestsResult.reason?.response?.data?.message ||
          'Received donation requests could not be loaded.'
        )
      }

      if (errors.length) {
        setError(errors.join(' '))
      }
    } catch {
      // Promise.allSettled normally handles individual failures; this is a
      // final safeguard for unexpected errors in the loading routine.
      setError('Unable to load your donor dashboard. Please try again.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  const pendingRequests = receivedRequests.filter(
    (request) => request.status === 'pending'
  )

  const verificationStatus = user?.verificationStatus
  const showVerificationNotice =
    verificationStatus && verificationStatus !== 'approved'

  return (
    <div className="donor-dashboard">
      <div className="donor-dashboard-toolbar">
        <div>
          <p className="dashboard-section-label">DONOR WORKSPACE</p>
          <h2 className="donor-page-title">
            Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}
          </h2>
          <p className="donor-page-description">
            Keep track of your food listings and respond to organizations
            requesting your donations.
          </p>
        </div>

        <button
          type="button"
          className="donor-refresh-button"
          onClick={() => fetchDashboardData(true)}
          disabled={loading || refreshing}
        >
          <RefreshCw size={15} className={refreshing ? 'is-spinning' : ''} />
          {refreshing ? 'Refreshing' : 'Refresh'}
        </button>
      </div>

      {showVerificationNotice && (
        <div className={`donor-verification-notice ${verificationStatus}`}>
          <strong>
            {verificationStatus === 'pending'
              ? 'Your account is awaiting verification.'
              : 'Your account is not approved yet.'}
          </strong>
          <p>
            {verificationStatus === 'pending'
              ? 'You can review your dashboard, but publishing donations requires donor approval.'
              : 'Please check your account details or contact the platform administrator if you need help.'}
          </p>
        </div>
      )}

      {error && (
        <div className="donor-dashboard-alert" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => fetchDashboardData(true)}>
            Try again
          </button>
        </div>
      )}

      <DashboardOverview
        title="Your contribution at a glance"
        description="A clear view of your current food donation activity."
        stats={[
          {
            icon: '🥗',
            label: 'Total Donations',
            value: loading ? '…' : stats.totalDonations ?? 0,
            description: 'Your active and past listings',
          },
          {
            icon: '📦',
            label: 'Available',
            value: loading ? '…' : stats.availableDonations ?? 0,
            description: 'Currently open for requests',
          },
          {
            icon: '⏸️',
            label: 'Unavailable',
            value: loading ? '…' : stats.unavailableDonations ?? 0,
            description: 'No longer open for requests',
          },
          {
            icon: '⌛',
            label: 'Expired',
            value: loading ? '…' : stats.expiredDonations ?? 0,
            description: 'Past the listed expiry date',
          },
        ]}
        actions={[
          {
            icon: '＋',
            title: 'Manage food donations',
            description: 'Create, edit, and update your food listings.',
            to: '/dashboard/donor/donations',
          },
          {
            icon: '✉',
            title: 'Review incoming requests',
            description: `${pendingRequests.length} pending ${
              pendingRequests.length === 1 ? 'request' : 'requests'
            } waiting for your decision.`,
            to: '/dashboard/donor/requests',
          },
          {
            icon: '♙',
            title: 'Update your profile',
            description: 'Keep your contact and organization details current.',
            to: '/dashboard/donor/profile',
          },
        ]}
      />

      <section className="donor-overview-grid">
        <div className="donor-overview-panel">
          <div className="donor-panel-heading">
            <div>
              <p className="dashboard-section-label">LATEST ACTIVITY</p>
              <h3>Recent donations</h3>
            </div>
            <Link to="/dashboard/donor/donations" className="donor-text-link">
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <p className="donor-panel-message">Loading your donations…</p>
          ) : recentDonations.length === 0 ? (
            <div className="donor-panel-empty">
              <Package size={25} />
              <h4>No donations listed yet</h4>
              <p>Your food listings will appear here after you create one.</p>
              <Link to="/dashboard/donor/donations">
                Create a donation <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <div className="donor-recent-list">
              {recentDonations.map((donation) => (
                <article className="donor-recent-item" key={donation.id}>
                  <div className="donor-recent-icon">
                    <Package size={18} />
                  </div>
                  <div className="donor-recent-details">
                    <h4>{donation.title}</h4>
                    <p>
                      {donation.quantity} {donation.unit} ·{' '}
                      {donation.city || 'Location not set'}
                    </p>
                    <span>Added {formatDate(donation.createdAt)}</span>
                  </div>
                  <span
                    className={`donor-status-pill ${donation.status || 'unknown'}`}
                  >
                    {formatStatus(donation.status)}
                  </span>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="donor-overview-panel">
          <div className="donor-panel-heading">
            <div>
              <p className="dashboard-section-label">NEEDS YOUR ATTENTION</p>
              <h3>Incoming requests</h3>
            </div>
            <Link to="/dashboard/donor/requests" className="donor-text-link">
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <p className="donor-panel-message">Loading requests…</p>
          ) : pendingRequests.length === 0 ? (
            <div className="donor-panel-empty">
              <Inbox size={25} />
              <h4>You're all caught up</h4>
              <p>New requests from approved charities will appear here.</p>
            </div>
          ) : (
            <div className="donor-request-preview-list">
              {pendingRequests.slice(0, 3).map((request) => (
                <article className="donor-request-preview" key={request.id}>
                  <div>
                    <h4>
                      {request.requester?.organizationName ||
                        request.requester?.name ||
                        'Charity organization'}
                    </h4>
                    <p>
                      Requested {request.requestedQuantity}{' '}
                      {request.donation?.unit || ''}
                      {request.donation?.title
                        ? ` of ${request.donation.title}`
                        : ''}
                    </p>
                  </div>
                  <span className="donor-pending-dot">Pending</span>
                </article>
              ))}

              {pendingRequests.length > 3 && (
                <p className="donor-more-requests">
                  +{pendingRequests.length - 3} more pending{' '}
                  {pendingRequests.length - 3 === 1 ? 'request' : 'requests'}
                </p>
              )}

              <Link
                to="/dashboard/donor/requests"
                className="donor-review-link"
              >
                Review requests <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default DonorDashboard
