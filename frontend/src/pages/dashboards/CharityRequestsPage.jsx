
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  RefreshCw,
  ClipboardList,
  Search,
  MapPin,
  CalendarDays,
  Package,
  Clock3,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowRight,
  Building2,
  Filter,
} from 'lucide-react'

import api from '../../services/api'
import '../../styles/dashboards/CharityRequestsPage.css'

// Available request statuses and their display information.
const REQUEST_STATUSES = [
  { value: 'all', label: 'All requests' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'fulfilled', label: 'Fulfilled' },
]

// Format status labels for display.
const formatStatus = (status = '') => {
  if (!status) return 'Unknown'

  return status.charAt(0).toUpperCase() + status.slice(1)
}

// Format dates safely.
const formatDate = (dateValue) => {
  if (!dateValue) return 'Date unavailable'

  const date = new Date(dateValue)

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable'
  }

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// Return an icon for each request status.
const getStatusIcon = (status) => {
  switch (status) {
    case 'approved':
      return <CheckCircle2 size={15} />

    case 'rejected':
      return <XCircle size={15} />

    case 'fulfilled':
      return <CheckCircle2 size={15} />

    case 'pending':
      return <Clock3 size={15} />

    case 'cancelled':
      return <XCircle size={15} />

    default:
      return <ClipboardList size={15} />
  }
}

const CharityRequestsPage = () => {
  const [requests, setRequests] = useState([])
  const [filter, setFilter] = useState('all')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')

  const [cancellingId, setCancellingId] = useState(null)

  // Fetch requests submitted by the currently logged-in charity.
  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get(
        '/donation-requests/mine/submitted'
      )

      setRequests(response.data.requests || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load your donation requests.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  // Load requests when the page first opens.
  useEffect(() => {
    fetchRequests()
  }, [fetchRequests])

  // Calculate request totals for the status filters.
  const statusCounts = useMemo(() => {
    const counts = {
      all: requests.length,
      pending: 0,
      approved: 0,
      rejected: 0,
      cancelled: 0,
      fulfilled: 0,
    }

    requests.forEach((request) => {
      if (Object.prototype.hasOwnProperty.call(counts, request.status)) {
        counts[request.status] += 1
      }
    })

    return counts
  }, [requests])

  // Filter requests based on the selected status.
  const filteredRequests = useMemo(() => {
    if (filter === 'all') {
      return requests
    }

    return requests.filter((request) => request.status === filter)
  }, [requests, filter])

  // Cancel only pending requests using the existing backend endpoint.
  const handleCancel = async (requestId) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this pending donation request?'
    )

    if (!confirmed) return

    try {
      setCancellingId(requestId)
      setActionError('')

      await api.patch(
        `/donation-requests/${requestId}/cancel`
      )

      // Refresh the list so the updated status is displayed.
      await fetchRequests()
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
        'Unable to cancel this request. Please try again.'
      )
    } finally {
      setCancellingId(null)
    }
  }

  // Display a helpful loading state.
  if (loading && requests.length === 0) {
    return (
      <section className="crp-page">
        <div className="crp-loading">
          <span className="crp-loading-spinner" />
          <h3>Loading your requests</h3>
          <p>Please wait while we retrieve your donation requests.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="crp-page">

      {/* Page heading */}
      <header className="crp-header">
        <div className="crp-header-content">
          <div className="crp-eyebrow">
            <span className="crp-eyebrow-line" />
            CHARITY WORKSPACE
          </div>

          <h1>My Requests</h1>

          <p>
            Keep track of your food donation requests and see
            the latest updates from donors.
          </p>
        </div>

        <div className="crp-header-actions">
          <button
            type="button"
            className="crp-refresh-button"
            onClick={fetchRequests}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? 'crp-spinning' : ''}
            />
            Refresh
          </button>

          <Link
            to="/discover-food"
            className="crp-discover-button"
          >
            <Search size={16} />
            Find food
            <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      {/* Request summary */}
      <div className="crp-summary">
        <div className="crp-summary-main">
          <div className="crp-summary-icon">
            <ClipboardList size={22} />
          </div>

          <div>
            <span className="crp-summary-label">
              TOTAL REQUESTS
            </span>

            <strong>{requests.length}</strong>

            <p>
              Donation requests submitted by your organization
            </p>
          </div>
        </div>

        <div className="crp-summary-divider" />

        <div className="crp-summary-stat">
          <span className="crp-summary-stat-icon crp-pending-icon">
            <Clock3 size={17} />
          </span>

          <div>
            <strong>{statusCounts.pending}</strong>
            <span>Pending</span>
          </div>
        </div>

        <div className="crp-summary-stat">
          <span className="crp-summary-stat-icon crp-approved-icon">
            <CheckCircle2 size={17} />
          </span>

          <div>
            <strong>{statusCounts.approved}</strong>
            <span>Approved</span>
          </div>
        </div>

        <div className="crp-summary-stat">
          <span className="crp-summary-stat-icon crp-rejected-icon">
            <XCircle size={17} />
          </span>

          <div>
            <strong>{statusCounts.rejected}</strong>
            <span>Rejected</span>
          </div>
        </div>
      </div>

      {/* Error messages */}
      {error && (
        <div className="crp-alert" role="alert">
          <AlertCircle size={18} />

          <span>{error}</span>

          <button type="button" onClick={fetchRequests}>
            Try again
          </button>
        </div>
      )}

      {actionError && (
        <div className="crp-alert" role="alert">
          <AlertCircle size={18} />
          <span>{actionError}</span>
        </div>
      )}

      {/* Request filter section */}
      <div className="crp-list-heading">
        <div>
          <div className="crp-section-label">
            <Filter size={14} />
            REQUEST MANAGEMENT
          </div>

          <h2>Your donation activity</h2>

          <p>
            View and manage the requests submitted by your organization.
          </p>
        </div>

        <span className="crp-results-count">
          {filteredRequests.length} results
        </span>
      </div>

      <div className="crp-filter-list">
        {REQUEST_STATUSES.map((status) => (
          <button
            type="button"
            key={status.value}
            className={`crp-filter-button ${
              filter === status.value ? 'active' : ''
            }`}
            onClick={() => setFilter(status.value)}
          >
            {status.label}

            <span>
              {statusCounts[status.value]}
            </span>
          </button>
        ))}
      </div>

      {/* Request cards */}
      {filteredRequests.length === 0 ? (
        <div className="crp-empty-state">
          <div className="crp-empty-icon">
            <ClipboardList size={30} />
          </div>

          <h3>
            {requests.length === 0
              ? 'No donation requests yet'
              : 'No requests found'}
          </h3>

          <p>
            {requests.length === 0
              ? 'When your organization requests an available food donation, it will appear here.'
              : 'There are no requests with this status. Select another filter to see your requests.'}
          </p>

          {requests.length === 0 && (
            <Link
              to="/discover-food"
              className="crp-empty-button"
            >
              Explore available food
              <ArrowRight size={15} />
            </Link>
          )}
        </div>
      ) : (
        <div className="crp-request-grid">
          {filteredRequests.map((request) => {
            const donation = request.donation
            const isPending = request.status === 'pending'
            const isCancelling = cancellingId === request.id

            const donorName =
              donation?.donor?.organizationName ||
              donation?.donor?.name ||
              'NutriShare donor'

            return (
              <article
                className={`crp-request-card crp-card-${request.status}`}
                key={request.id}
              >
                {/* Card heading */}
                <div className="crp-card-top">
                  <div className="crp-food-icon">
                    <Package size={21} />
                  </div>

                  <div className="crp-card-heading">
                    <span className="crp-request-number">
                      REQUEST #{request.id}
                    </span>

                    <h3>
                      {donation?.title || 'Donation listing'}
                    </h3>
                  </div>

                  <span
                    className={`crp-status crp-status-${request.status}`}
                  >
                    {getStatusIcon(request.status)}
                    {formatStatus(request.status)}
                  </span>
                </div>

                {/* Donation details */}
                <div className="crp-card-details">
                  <div className="crp-detail-item">
                    <span className="crp-detail-icon">
                      <Package size={15} />
                    </span>

                    <div>
                      <small>Requested quantity</small>
                      <strong>
                        {request.requestedQuantity}{' '}
                        {donation?.unit || ''}
                      </strong>
                    </div>
                  </div>

                  <div className="crp-detail-item">
                    <span className="crp-detail-icon">
                      <MapPin size={15} />
                    </span>

                    <div>
                      <small>Donation location</small>
                      <strong>
                        {donation?.city || 'Not available'}
                        {donation?.district
                          ? `, ${donation.district}`
                          : ''}
                      </strong>
                    </div>
                  </div>

                  <div className="crp-detail-item">
                    <span className="crp-detail-icon">
                      <CalendarDays size={15} />
                    </span>

                    <div>
                      <small>Submitted on</small>
                      <strong>
                        {formatDate(request.createdAt)}
                      </strong>
                    </div>
                  </div>

                  <div className="crp-detail-item">
                    <span className="crp-detail-icon">
                      <Building2 size={15} />
                    </span>

                    <div>
                      <small>Food donor</small>
                      <strong>{donorName}</strong>
                    </div>
                  </div>
                </div>

                {/* Charity message */}
                {request.message && (
                  <div className="crp-message">
                    <span>YOUR MESSAGE TO THE DONOR</span>

                    <p>{request.message}</p>
                  </div>
                )}

                {/* Review date */}
                {request.reviewedAt && (
                  <div className="crp-reviewed-info">
                    <CheckCircle2 size={14} />
                    Reviewed on {formatDate(request.reviewedAt)}
                  </div>
                )}

                {/* Card footer */}
                <div className="crp-card-footer">
                  <span className="crp-card-footer-note">
                    {isPending
                      ? 'Waiting for donor response'
                      : `Request ${request.status}`}
                  </span>

                  {isPending && (
                    <button
                      type="button"
                      className="crp-cancel-button"
                      disabled={isCancelling}
                      onClick={() => handleCancel(request.id)}
                    >
                      {isCancelling ? (
                        <>
                          <RefreshCw
                            size={14}
                            className="crp-spinning"
                          />
                          Cancelling
                        </>
                      ) : (
                        'Cancel request'
                      )}
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}

    </section>
  )
}

export default CharityRequestsPage
