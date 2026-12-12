
import { useCallback, useEffect, useState } from 'react'
import {
  MapPin,
  Package,
  RefreshCw,
  CheckCircle2,
  Clock3,
  Truck,
} from 'lucide-react'

import api from '../../services/api'
import '../../styles/dashboards/VolunteerDeliveriesPage.css'

const STATUS_LABELS = {
  pending: 'Pending',
  assigned: 'Assigned',
  picked_up: 'Picked up',
  in_transit: 'In transit',
  delivered: 'Delivered',
  failed: 'Unable to complete',
}

const NEXT_STATUS = {
  assigned: 'picked_up',
  picked_up: 'in_transit',
  in_transit: 'delivered',
}

const NEXT_ACTION_LABELS = {
  picked_up: 'Confirm pickup',
  in_transit: 'Start delivery',
  delivered: 'Confirm delivered',
}

const formatDate = (date) => {
  if (!date) return 'Not recorded'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Not recorded'
  }

  return parsedDate.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

const VolunteerDeliveriesPage = () => {
  const [deliveries, setDeliveries] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [processingId, setProcessingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Load deliveries assigned to the logged-in volunteer.
  const fetchDeliveries = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }

    setError('')

    try {
      const response = await api.get('/deliveries/mine')
      setDeliveries(response.data.deliveries || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load your assigned deliveries.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchDeliveries()
  }, [fetchDeliveries])

  // Save the next delivery status through the protected backend endpoint.
  const handleStatusUpdate = async (delivery) => {
    const nextStatus = NEXT_STATUS[delivery.status]

    if (!nextStatus) return

    setProcessingId(delivery.id)
    setError('')
    setSuccess('')

    try {
      await api.patch(`/deliveries/${delivery.id}/status`, {
        status: nextStatus,
      })

      setSuccess(
        `Delivery #${delivery.id} updated to ${STATUS_LABELS[nextStatus]}.`
      )

      await fetchDeliveries(true)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update this delivery. Please try again.'
      )
    } finally {
      setProcessingId(null)
    }
  }

  const activeCount = deliveries.filter((delivery) =>
    ['assigned', 'picked_up', 'in_transit'].includes(delivery.status)
  ).length

  const completedCount = deliveries.filter(
    (delivery) => delivery.status === 'delivered'
  ).length

  return (
    <section className="volunteer-deliveries-page">
      <div className="volunteer-deliveries-heading">
        <div>
          <p className="dashboard-section-label">VOLUNTEER WORKSPACE</p>
          <h2>My Deliveries</h2>
          <p>
            View your assigned collections and keep each delivery's progress
            up to date.
          </p>
        </div>

        <button
          type="button"
          className="volunteer-refresh-button"
          onClick={() => fetchDeliveries(true)}
          disabled={loading || refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? 'volunteer-spinning' : ''}
          />
          {refreshing ? 'Refreshing' : 'Refresh'}
        </button>
      </div>

      <div className="volunteer-delivery-summary">
        <div className="volunteer-summary-item">
          <span className="volunteer-summary-icon">
            <Truck size={19} />
          </span>
          <div>
            <span>Active deliveries</span>
            <strong>{loading ? '…' : activeCount}</strong>
          </div>
        </div>

        <div className="volunteer-summary-item">
          <span className="volunteer-summary-icon completed">
            <CheckCircle2 size={19} />
          </span>
          <div>
            <span>Completed deliveries</span>
            <strong>{loading ? '…' : completedCount}</strong>
          </div>
        </div>
      </div>

      {error && (
        <div className="volunteer-delivery-alert error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="volunteer-delivery-alert success" role="status">
          {success}
        </div>
      )}

      <div className="volunteer-delivery-list-panel">
        <div className="volunteer-delivery-list-heading">
          <div>
            <h3>Assigned tasks</h3>
            <p>
              {loading
                ? 'Loading your delivery list…'
                : `${deliveries.length} delivery record${deliveries.length === 1 ? '' : 's'}`}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="volunteer-delivery-empty">
            Loading your deliveries…
          </div>
        ) : deliveries.length === 0 ? (
          <div className="volunteer-delivery-empty">
            <div className="volunteer-empty-icon">
              <Package size={27} />
            </div>
            <h4>No deliveries assigned yet</h4>
            <p>
              When a delivery is assigned to your volunteer account, it will
              appear here.
            </p>
          </div>
        ) : (
          <div className="volunteer-delivery-list">
            {deliveries.map((delivery) => {
              const donation = delivery.donationRecord || {}
              const request = delivery.requestRecord || {}
              const donor = donation.donorUser || {}
              const recipient = request.requesterUser || {}
              const nextStatus = NEXT_STATUS[delivery.status]
              const isProcessing = processingId === delivery.id

              return (
                <article
                  className="volunteer-delivery-card"
                  key={delivery.id}
                >
                  <div className="volunteer-delivery-card-top">
                    <div className="volunteer-delivery-title">
                      <span className="volunteer-food-icon">
                        <Package size={19} />
                      </span>
                      <div>
                        <span className="volunteer-delivery-id">
                          DELIVERY #{delivery.id}
                        </span>
                        <h4>{donation.title || 'Food donation'}</h4>
                      </div>
                    </div>

                    <span
                      className={`volunteer-delivery-status ${delivery.status}`}
                    >
                      {STATUS_LABELS[delivery.status] || delivery.status}
                    </span>
                  </div>

                  <div className="volunteer-delivery-details">
                    <div>
                      <span>Pickup location</span>
                      <strong>
                        <MapPin size={14} />
                        {donation.pickupAddress || 'Address not available'}
                      </strong>
                      <small>
                        {[donation.city, donation.district]
                          .filter(Boolean)
                          .join(', ')}
                      </small>
                    </div>

                    <div>
                      <span>Food quantity</span>
                      <strong>
                        {request.requestedQuantity ??
                          donation.quantity ??
                          'Not specified'}{' '}
                        {donation.unit || ''}
                      </strong>
                      <small>{donation.foodCategory || 'Food donation'}</small>
                    </div>

                    <div>
                      <span>Donor</span>
                      <strong>
                        {donor.organizationName || donor.name || 'Not available'}
                      </strong>
                      <small>Food collection contact</small>
                    </div>

                    <div>
                      <span>Recipient</span>
                      <strong>
                        {recipient.organizationName ||
                          recipient.name ||
                          'Not available'}
                      </strong>
                      <small>Delivery destination contact</small>
                    </div>
                  </div>

                  {request.message && (
                    <div className="volunteer-delivery-message">
                      <span>Request note</span>
                      <p>{request.message}</p>
                    </div>
                  )}

                  <div className="volunteer-delivery-card-bottom">
                    <div className="volunteer-delivery-time">
                      <Clock3 size={14} />
                      <span>
                        {delivery.status === 'delivered'
                          ? `Delivered: ${formatDate(delivery.deliveryTime)}`
                          : delivery.status === 'picked_up' ||
                              delivery.status === 'in_transit'
                            ? `Picked up: ${formatDate(delivery.pickupTime)}`
                            : `Assigned: ${formatDate(delivery.createdAt)}`}
                      </span>
                    </div>

                    {nextStatus && (
                      <button
                        type="button"
                        className="volunteer-progress-button"
                        disabled={isProcessing}
                        onClick={() => handleStatusUpdate(delivery)}
                      >
                        {isProcessing
                          ? 'Saving…'
                          : NEXT_ACTION_LABELS[nextStatus]}
                      </button>
                    )}

                    {delivery.status === 'delivered' && (
                      <span className="volunteer-completed-label">
                        <CheckCircle2 size={16} />
                        Completed
                      </span>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

export default VolunteerDeliveriesPage
