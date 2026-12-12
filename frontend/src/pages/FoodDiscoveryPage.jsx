
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import '../styles/pages/FoodDiscoveryPage.css'

const categories = [
  'fruits',
  'vegetables',
  'grains',
  'dairy',
  'bakery',
  'cooked_food',
  'packaged_food',
  'other',
]

const FoodDiscoveryPage = () => {
  const [donations, setDonations] = useState([])
  const [category, setCategory] = useState('')
  const [city, setCity] = useState('')
  const [district, setDistrict] = useState('')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchDonations = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/donation-requests/available', {
        params: { category, city: city.trim(), district: district.trim(), page },
      })

      setDonations(response.data.donations || [])
      setPagination(response.data.pagination || {})
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load available donations. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [category, city, district, page])

  useEffect(() => {
    fetchDonations()
  }, [fetchDonations])

  const handleSearch = (event) => {
    event.preventDefault()
    setPage(1)
    fetchDonations()
  }

  const formatCategory = (value) =>
    value.replaceAll('_', ' ').replace(/\b\w/g, (char) => char.toUpperCase())

  return (
    <main className="food-discovery-page">
      <section className="discovery-hero">
        <div className="discovery-hero-content">
          <span className="discovery-eyebrow">NUTRISHARE FOOD NETWORK</span>
          <h1>Discover Food. Reduce Waste. Share Hope.</h1>
          <p>
            Explore available food donations and help good food reach
            communities that need it.
          </p>
        </div>
      </section>

      <section className="discovery-container">
        <div className="discovery-heading">
          <div>
            <span className="section-eyebrow">AVAILABLE DONATIONS</span>
            <h2>Explore food donations</h2>
            <p>Find available food by category and location.</p>
          </div>
          <span className="donation-count">
            {pagination.total ?? 0} listings
          </span>
        </div>

        <form className="discovery-filters" onSubmit={handleSearch}>
          <div className="filter-field">
            <label htmlFor="food-category">Food category</label>
            <select
              id="food-category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value)
                setPage(1)
              }}
            >
              <option value="">All categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {formatCategory(item)}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="food-city">City</label>
            <input
              id="food-city"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder="Enter city"
            />
          </div>

          <div className="filter-field">
            <label htmlFor="food-district">District</label>
            <input
              id="food-district"
              value={district}
              onChange={(event) => setDistrict(event.target.value)}
              placeholder="Enter district"
            />
          </div>

          <button className="discovery-search-button" type="submit">
            Search donations
          </button>
        </form>

        {loading ? (
          <div className="discovery-message">Loading available donations...</div>
        ) : error ? (
          <div className="discovery-message discovery-error">
            <p>{error}</p>
            <button onClick={fetchDonations}>Try again</button>
          </div>
        ) : donations.length === 0 ? (
          <div className="discovery-empty">
            <h3>No donations found</h3>
            <p>
              There are no available donations matching your search.
              Try changing the filters.
            </p>
          </div>
        ) : (
          <>
            <div className="donation-grid">
              {donations.map((donation) => (
                <article className="discovery-card" key={donation.id}>
                  <div className="donation-card-top">
                    <span className="food-category">
                      {formatCategory(donation.foodCategory)}
                    </span>
                    <span className="available-label">Available</span>
                  </div>

                  <div className="donation-card-content">
                    <h3>{donation.title}</h3>
                    <p className="donation-description">
                      {donation.description}
                    </p>

                    <div className="donation-details">
                      <p>
                        <strong>Quantity:</strong> {donation.quantity}{' '}
                        {donation.unit}
                      </p>
                      <p>
                        <strong>Location:</strong> {donation.city},{' '}
                        {donation.district}
                      </p>
                      <p>
                        <strong>Expires:</strong>{' '}
                        {new Date(donation.expiryDate).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="donation-donor">
                      <span>Donated by</span>
                      <strong>
                        {donation.donor?.organizationName ||
                          donation.donor?.name ||
                          'NutriShare donor'}
                      </strong>
                    </div>
                  </div>

                  <Link
                    to={`/donations/${donation.id}`}
                    className="donation-view-link"
                  >
                    View donation
                  </Link>
                </article>
              ))}
            </div>

            <div className="discovery-pagination">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                Previous
              </button>

              <span>
                Page {pagination.page || page} of{' '}
                {pagination.totalPages || 1}
              </span>

              <button
                type="button"
                disabled={page >= (pagination.totalPages || 1)}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </button>
            </div>
          </>
        )}
      </section>
    </main>
  )
}

export default FoodDiscoveryPage
