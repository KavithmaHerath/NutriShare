import { useCallback, useEffect, useMemo, useState } from 'react'
import { Check, Clock3, RefreshCw, X } from 'lucide-react'
import api from '../../services/api'
import '../../styles/dashboards/DonorRequestsPage.css'

const FILTERS = [
  { label: 'All requests', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Approved', value: 'approved' },
  { label: 'Rejected', value: 'rejected' },
]

const formatDate = (date) => {
  if (!date) return 'Date unavailable'

  const parsedDate = new Date(date)
  if (Number.isNaN(parsedDate.getTime())) return 'Date unavailable'

  return parsedDate.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

const DonorRequestsPage = () => {
  const [requests, setRequests] = useState([])
  const [activeFilter, setActiveFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [processingId, setProcessingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // The backend already provides this endpoint for donor-owned donations.
  const fetchRequests = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }

    setError('')

    try {
      const response = await api.get('/donation-requests/mine/received')
      setRequests(response.data.requests || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load incoming donation requests.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchRequests()
  }, [fetchRequests])

  const visibleRequests = useMemo(() => {
    if (activeFilter === 'all') return requests

    return requests.filter((request) => request.status === activeFilter)
  }, [activeFilter, requests])

  const pendingCount = requests.filter(
    (request) => request.status === 'pending'
  ).length

  // Use the existing review API. The backend verifies donation ownership
  // and only allows pending requests to be approved or rejected.
  const handleReview = async (requestId, status) => {
    setProcessingId(requestId)
    setError('')
    setSuccess('')

    try {
      const response = await api.patch(
        `/donation-requests/${requestId}/review`,
        { status }
      )

      const updatedRequest = response.data.request

      // Update the matching item immediately, then refresh from the server
      // so the list always reflects the saved database state.
      if (updatedRequest) {
        setRequests((current) =>
          current.map((request) =>
            request.id === requestId ? updatedRequest : request
          )
        )
      }

      setSuccess(
        status === 'approved'
          ? 'Request approved successfully.'
          : 'Request rejected successfully.'
      )

      await fetchRequests(true)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to review this request. Please try again.'
      )
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <section className="donor-requests-page">
      <div className="donor-requests-heading">
        <div>
          <p className="dashboard-section-label">DONOR WORKSPACE</p>
          <h2>Incoming donation requests</h2>
          <p>
            Review requests from charities for the food you have listed.
          </p>
        </div>

        <button
          type="button"
          className="donor-refresh-button"
          onClick={() => fetchRequests(true)}
          disabled={loading || refreshing}
        >
          <RefreshCw size={15} className={refreshing ? 'is-spinning' : ''} />
          {refreshing ? 'Refreshing' : 'Refresh'}
        </button>
      </div>

      <div className="donor-requests-summary">
        <div className="donor-requests-summary-icon">
          <Clock3 size={20} />
        </div>
        <div>
          <span>Requests awaiting your decision</span>
          <strong>{loading ? '…' : pendingCount}</strong>
        </div>
      </div>

      {error && (
        <div className="donor-requests-alert error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="donor-requests-alert success" role="status">
          {success}
        </div>
      )}

      <div className="donor-requests-list-panel">
        <div className="donor-requests-filter-row">
          <div>
            <h3>Request history</h3>
            <p>All requests connected to your donation listings.</p>
          </div>

          <div className="donor-request-filters" aria-label="Filter requests">
            {FILTERS.map((filter) => (
              <button
                type="button"
                key={filter.value}
                className={
                  activeFilter === filter.value ? 'active' : ''
                }
                onClick={() => setActiveFilter(filter.value)}
              >
                {filter.label}
                {filter.value === 'pending' && !loading
                  ? ` (${pendingCount})`
                  : ''}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="donor-requests-empty">
            Loading incoming requests…
          </div>
        ) : visibleRequests.length === 0 ? (
          <div className="donor-requests-empty">
            <div className="donor-requests-empty-icon">
              <Clock3 size={25} />
            </div>
            <h4>
              {activeFilter === 'all'
                ? 'No requests received yet'
                : `No ${activeFilter} requests`}
            </h4>
            <p>
              {activeFilter === 'all'
                ? 'When a charity requests one of your donations, it will appear here.'
                : 'Try another filter to view requests with a different status.'}
            </p>
          </div>
        ) : (
          <div className="donor-request-list">
            {visibleRequests.map((request) => {
              const donation = request.donation || {}
              const requester = request.requester || {}
              const isProcessing = processingId === request.id

              return (
                <article className="donor-request-card" key={request.id}>
                  <div className="donor-request-card-top">
                    <div className="donor-request-organization">
                      <div className="donor-request-avatar">
                        {(requester.organizationName || requester.name || 'C')
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div>
                        <h4>
                          {requester.organizationName ||
                            requester.name ||
                            'Charity organization'}
                        </h4>
                        <p>
                          {requester.organizationName && requester.name
                            ? requester.name
                            : requester.email || 'Contact details unavailable'}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`donor-request-status ${request.status}`}
                    >
                      {request.status || 'unknown'}
                    </span>
                  </div>

                  <div className="donor-request-food">
                    <div>
                      <span>Requested donation</span>
                      <strong>
                        {donation.title || 'Donation listing unavailable'}
                      </strong>
                    </div>
                    <div>
                      <span>Requested quantity</span>
                      <strong>
                        {request.requestedQuantity} {donation.unit || ''}
                      </strong>
                    </div>
                    <div>
                      <span>Location</span>
                      <strong>
                        {[donation.city, donation.district]
                          .filter(Boolean)
                          .join(', ') || 'Not available'}
                      </strong>
                    </div>
                  </div>

                  {request.message && (
                    <div className="donor-request-message">
                      <span>Message from the organization</span>
                      <p>{request.message}</p>
                    </div>
                  )}

                  <div className="donor-request-card-bottom">
                    <span className="donor-request-date">
                      Received {formatDate(request.createdAt)}
                    </span>

                    {request.status === 'pending' && (
                      <div className="donor-request-actions">
                        <button
                          type="button"
                          className="donor-reject-request-button"
                          disabled={isProcessing}
                          onClick={() =>
                            handleReview(request.id, 'rejected')
                          }
                        >
                          <X size={15} />
                          {isProcessing ? 'Saving…' : 'Reject'}
                        </button>

                        <button
                          type="button"
                          className="donor-approve-request-button"
                          disabled={isProcessing}
                          onClick={() =>
                            handleReview(request.id, 'approved')
                          }
                        >
                          <Check size={15} />
                          {isProcessing ? 'Saving…' : 'Approve'}
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>

      <p className="donor-approval-note">
        <strong>Before approving:</strong> your current backend marks the
        entire donation listing as unavailable when a request is approved,
        even when the requested quantity is smaller than the listed quantity.
        This existing behavior has been preserved.
      </p>
    </section>
  )
}

export default DonorRequestsPage
