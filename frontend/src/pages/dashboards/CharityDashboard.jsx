import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search, ClipboardList, Clock3, CheckCircle2, RefreshCw,
  ArrowRight, ShieldCheck, AlertCircle
} from 'lucide-react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import '../../styles/dashboards/CharityDashboard.css'

// Format values consistently without assuming the API always returns a number.
const numberValue = (value) => Number(value || 0).toLocaleString()

const CharityDashboard = () => {
  const { user } = useAuth()
  const [donations, setDonations] = useState([])
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Load the available listings and this charity's submitted requests.
  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const [donationResponse, requestResponse] = await Promise.all([
        api.get('/donation-requests/available', { params: { page: 1, limit: 6 } }),
        api.get('/donation-requests/mine/submitted'),
      ])

      setDonations(donationResponse.data.donations || [])
      setRequests(requestResponse.data.requests || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load your charity dashboard. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const pendingCount = requests.filter((item) => item.status === 'pending').length
  const approvedCount = requests.filter((item) => item.status === 'approved').length
  const fulfilledCount = requests.filter((item) => item.status === 'fulfilled').length

  const stats = [
    { label: 'Available donations', value: numberValue(donations.length), note: 'Listings on this page', icon: <Search size={19} /> },
    { label: 'My requests', value: numberValue(requests.length), note: 'Requests submitted', icon: <ClipboardList size={19} /> },
    { label: 'Pending requests', value: numberValue(pendingCount), note: 'Waiting for donor review', icon: <Clock3 size={19} /> },
    { label: 'Approved requests', value: numberValue(approvedCount), note: 'Accepted by the donor', icon: <CheckCircle2 size={19} /> },
  ]

  return (
    <section className="charity-dashboard">
      <div className="charity-welcome">
        <div>
          <p className="dashboard-section-label">CHARITY WORKSPACE</p>
          <h2>Welcome, {user?.organizationName || user?.name || 'Charity'}.</h2>
          <p>Find surplus food, submit requests, and keep track of your organization’s requests.</p>
        </div>
        <button type="button" className="charity-refresh" onClick={loadDashboard} disabled={loading}>
          <RefreshCw size={16} className={loading ? 'charity-spin' : ''} />
          Refresh
        </button>
      </div>

      {user?.verificationStatus !== 'approved' && (
        <div className="charity-verification-notice" role="status">
          <ShieldCheck size={20} />
          <div>
            <strong>Organization verification: {user?.verificationStatus || 'pending'}</strong>
            <p>You can explore available donations, but only approved charities can submit donation requests.</p>
          </div>
        </div>
      )}

      {error && (
        <div className="charity-dashboard-alert" role="alert">
          <AlertCircle size={18} /> <span>{error}</span>
          <button type="button" onClick={loadDashboard}>Try again</button>
        </div>
      )}

      <div className="charity-stat-grid">
        {stats.map((stat) => (
          <article className="charity-stat-card" key={stat.label}>
            <span className="charity-stat-icon">{stat.icon}</span>
            <p>{stat.label}</p>
            <strong>{loading ? '—' : stat.value}</strong>
            <small>{stat.note}</small>
          </article>
        ))}
      </div>

      <div className="charity-dashboard-columns">
        <section className="charity-dashboard-panel">
          <div className="charity-panel-heading">
            <div>
              <p className="dashboard-section-label">FOOD NETWORK</p>
              <h3>Recently available donations</h3>
            </div>
            <Link to="/discover-food">Browse all <ArrowRight size={14} /></Link>
          </div>

          {loading ? <p className="charity-muted">Loading donations…</p> : donations.length === 0 ? (
            <div className="charity-empty-state">
              <Search size={25} />
              <strong>No available listings found</strong>
              <p>Check again later or browse the discovery page.</p>
            </div>
          ) : (
            <div className="charity-recent-list">
              {donations.slice(0, 5).map((donation) => (
                <article className="charity-recent-item" key={donation.id}>
                  <div>
                    <strong>{donation.title}</strong>
                    <p>{donation.quantity} {donation.unit} · {donation.city}, {donation.district}</p>
                  </div>
                  <Link to={`/donations/${donation.id}`} aria-label={`View ${donation.title}`}>
                    View <ArrowRight size={14} />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="charity-dashboard-panel">
          <div className="charity-panel-heading">
            <div>
              <p className="dashboard-section-label">REQUEST ACTIVITY</p>
              <h3>Recent requests</h3>
            </div>
            <Link to="/dashboard/charity/requests">View all <ArrowRight size={14} /></Link>
          </div>

          {loading ? <p className="charity-muted">Loading requests…</p> : requests.length === 0 ? (
            <div className="charity-empty-state">
              <ClipboardList size={25} />
              <strong>No requests submitted yet</strong>
              <p>Explore available donations and submit your first request.</p>
            </div>
          ) : (
            <div className="charity-recent-list">
              {requests.slice(0, 5).map((request) => (
                <article className="charity-recent-item" key={request.id}>
                  <div>
                    <strong>{request.donation?.title || `Request #${request.id}`}</strong>
                    <p>{request.requestedQuantity} {request.donation?.unit || ''} requested</p>
                  </div>
                  <span className={`charity-status charity-status-${request.status}`}>{request.status}</span>
                </article>
              ))}
            </div>
          )}
          <p className="charity-small-note">
            {fulfilledCount} fulfilled {fulfilledCount === 1 ? 'request' : 'requests'} recorded.
          </p>
        </section>
      </div>
    </section>
  )
}

export default CharityDashboard
