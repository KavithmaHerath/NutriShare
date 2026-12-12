
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  MapPin,
  Package,
  RefreshCw,
  UserRound,
  Leaf,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import '../../styles/dashboards/CommunityDashboard.css'

// Convert backend category values into readable labels.
const formatCategory = (value = '') =>
  value.replaceAll('_', ' ').replace(/\b\w/g, (char) =>
    char.toUpperCase()
  )

// Format expiry dates safely.
const formatDate = (value) => {
  if (!value) return 'Date unavailable'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable'
  }

  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const CommunityDashboard = () => {
  const { user } = useAuth()

  const [donations, setDonations] = useState([])
  const [totalDonations, setTotalDonations] = useState(0)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  // Load a small selection of recent donations for the dashboard.
  const fetchDonations = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }

    setError('')

    try {
      const response = await api.get('/donation-requests/available', {
        params: {
          page: 1,
          limit: 4,
        },
      })

      setDonations(response.data.donations || [])
      setTotalDonations(response.data.pagination?.total || 0)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load available food donations. Please try again.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchDonations()
  }, [fetchDonations])

  const accountStatus =
    user?.accountStatus === 'suspended' ? 'Suspended' : 'Active'

  return (
    <section className="community-dashboard">
      {/* Welcome heading and main discovery action */}
      <div className="community-welcome">
        <div className="community-welcome-copy">
          <p className="dashboard-section-label">
            COMMUNITY MEMBER WORKSPACE
          </p>

          <h2>
            Welcome, {user?.name?.split(' ')[0] || 'Community Member'}
          </h2>

          <p>
            Explore food-sharing opportunities, discover available
            donations and stay connected with the NutriShare community.
          </p>
        </div>

        <Link
          to="/discover-food"
          className="community-primary-link"
        >
          Explore available food
          <ArrowRight size={17} />
        </Link>
      </div>

      {/* Community account and food availability summary */}
      <div className="community-stat-grid">
        <article className="community-stat-card">
          <span className="community-stat-icon">
            <Package size={20} />
          </span>

          <div>
            <p>Available donations</p>
            <h3>{loading ? '…' : totalDonations}</h3>
            <span>Currently listed on NutriShare</span>
          </div>
        </article>

        <article className="community-stat-card">
          <span className="community-stat-icon sage">
            <Leaf size={20} />
          </span>

          <div>
            <p>Recent listings</p>
            <h3>{loading ? '…' : donations.length}</h3>
            <span>Shown in your dashboard</span>
          </div>
        </article>

        <article className="community-stat-card">
          <span className="community-stat-icon terracotta">
            <UserRound size={20} />
          </span>

          <div>
            <p>Account type</p>
            <h3 className="community-stat-text">Member</h3>
            <span>Community account</span>
          </div>
        </article>

        <article className="community-stat-card">
          <span className="community-stat-icon sage">
            <Leaf size={20} />
          </span>

          <div>
            <p>Account status</p>
            <h3 className="community-stat-text">{accountStatus}</h3>
            <span>Your current account status</span>
          </div>
        </article>
      </div>

      {/* Recent available donations */}
      <section className="community-listings-panel">
        <div className="community-panel-heading">
          <div>
            <p className="dashboard-section-label">
              FOOD SHARING NETWORK
            </p>
            <h3>Recently available</h3>
            <p>
              Explore some of the latest food donations shared on
              NutriShare.
            </p>
          </div>

          <button
            type="button"
            className="community-refresh-button"
            onClick={() => fetchDonations(true)}
            disabled={loading || refreshing}
            aria-label="Refresh available donations"
          >
            <RefreshCw
              size={16}
              className={refreshing ? 'community-refreshing' : ''}
            />
            <span>{refreshing ? 'Refreshing' : 'Refresh'}</span>
          </button>
        </div>

        {error && (
          <div className="community-error" role="alert">
            <p>{error}</p>

            <button
              type="button"
              onClick={() => fetchDonations()}
            >
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="community-empty-state">
            Loading available donations...
          </div>
        ) : !error && donations.length === 0 ? (
          <div className="community-empty-state">
            <div className="community-empty-icon">
              <Package size={25} />
            </div>

            <h4>No available donations right now</h4>

            <p>
              New food listings will appear here when donors share
              available food.
            </p>

            <Link to="/discover-food">
              Visit food discovery
              <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="community-listing-grid">
            {donations.map((donation) => (
              <article
                className="community-listing-card"
                key={donation.id}
              >
                <div className="community-listing-top">
                  <span className="community-category">
                    {formatCategory(donation.foodCategory)}
                  </span>

                  <span className="community-available-label">
                    Available
                  </span>
                </div>

                <div className="community-listing-content">
                  <h4>{donation.title}</h4>

                  <p className="community-listing-description">
                    {donation.description}
                  </p>

                  <div className="community-listing-info">
                    <p>
                      <strong>Quantity:</strong>{' '}
                      {donation.quantity} {donation.unit}
                    </p>

                    <p>
                      <MapPin size={14} />
                      {donation.city}, {donation.district}
                    </p>

                    <p>
                      <strong>Expires:</strong>{' '}
                      {formatDate(donation.expiryDate)}
                    </p>
                  </div>

                  <div className="community-donor-info">
                    <span>Shared by</span>

                    <strong>
                      {donation.donor?.organizationName ||
                        donation.donor?.name ||
                        'NutriShare donor'}
                    </strong>
                  </div>
                </div>

                <Link
                  to={`/donations/${donation.id}`}
                  className="community-view-link"
                >
                  View donation
                  <ArrowRight size={15} />
                </Link>
              </article>
            ))}
          </div>
        )}

        {/* Link to the full discovery page */}
        <div className="community-panel-footer">
          <Link to="/discover-food">
            View all available donations
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Clear information about what community accounts can do */}
      <section className="community-information">
        <div className="community-information-icon">
          <Leaf size={21} />
        </div>

        <div>
          <h3>Be part of a food-conscious community</h3>

          <p>
            Community members can explore available food donations and
            view their details. Donation requests are currently submitted
            by approved charity organizations through the NutriShare
            request process.
          </p>
        </div>
      </section>
    </section>
  )
}

export default CommunityDashboard
