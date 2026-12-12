
import { useCallback, useEffect, useState } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import '../../styles/dashboards/DonationsPage.css'

const initialForm = {
  title: '',
  description: '',
  foodCategory: 'vegetables',
  quantity: '',
  unit: 'kg',
  expiryDate: '',
  pickupAddress: '',
  city: '',
  district: '',
}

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

const units = [
  'kg',
  'g',
  'litres',
  'pieces',
  'packets',
  'boxes',
  'portions',
]

const getLocalDate = () => {
  const date = new Date()
  date.setDate(date.getDate() + 1)

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const DonationsPage = () => {
  const { user } = useAuth()

  const [donations, setDonations] = useState([])
  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const isApproved = user?.verificationStatus === 'approved'

  const fetchDonations = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/donations/my')
      setDonations(response.data.donations || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load your donations.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDonations()
  }, [fetchDonations])

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const resetForm = () => {
    setForm(initialForm)
    setEditingId(null)
    setError('')
  }

  const handleEdit = (donation) => {
    setEditingId(donation.id)

    setForm({
      title: donation.title,
      description: donation.description,
      foodCategory: donation.foodCategory,
      quantity: String(donation.quantity),
      unit: donation.unit,
      expiryDate: new Date(donation.expiryDate)
        .toLocaleDateString('en-CA'),
      pickupAddress: donation.pickupAddress,
      city: donation.city,
      district: donation.district,
    })

    setError('')
    setSuccess('')

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!isApproved) {
      setError('Your organization must be approved before publishing donations.')
      return
    }

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const payload = {
        ...form,
        quantity: Number(form.quantity),
        expiryDate: new Date(
          `${form.expiryDate}T23:59:59`
        ).toISOString(),
      }

      if (editingId) {
        await api.put(`/donations/${editingId}`, payload)
        setSuccess('Donation updated successfully.')
      } else {
        await api.post('/donations', payload)
        setSuccess('Donation created successfully.')
      }

      resetForm()
      await fetchDonations()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save the donation.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleStatusChange = async (donation) => {
    const nextStatus =
      donation.status === 'available'
        ? 'unavailable'
        : 'available'

    try {
      setError('')
      setSuccess('')

      await api.patch(
        `/donations/${donation.id}/status`,
        { status: nextStatus }
      )

      setSuccess('Donation availability updated.')
      await fetchDonations()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update donation status.'
      )
    }
  }

  const handleRemove = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to remove this donation listing?'
    )

    if (!confirmed) return

    try {
      setError('')
      setSuccess('')

      await api.delete(`/donations/${id}`)

      setSuccess('Donation listing removed.')
      await fetchDonations()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to remove donation.'
      )
    }
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString()
  }

  return (
    <div className="donations-page">
      <div className="donations-heading">
        <div>
          <p className="dashboard-section-label">
            DONATION MANAGEMENT
          </p>
          <h2>My Food Donations</h2>
          <p>
            Create and manage your surplus food listings.
          </p>
        </div>

        <div className="donation-count">
          {donations.length} Listings
        </div>
      </div>

      {!isApproved && (
        <div className="donation-warning">
          <strong>Organization approval required</strong>
          <p>
            Your account must be approved before you can
            create or edit donation listings.
          </p>
        </div>
      )}

      {error && (
        <div className="donation-message error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="donation-message success-message">
          {success}
        </div>
      )}

      <section className="donation-form-card">
        <div className="donation-section-heading">
          <div>
            <h3>
              {editingId ? 'Edit Donation' : 'Create New Donation'}
            </h3>
            <p>
              Provide accurate information about your surplus food.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="donation-form-grid">
            <div className="donation-field full-width">
              <label htmlFor="title">Donation Title</label>
              <input
                id="title"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Fresh Vegetables"
                minLength={2}
                maxLength={120}
                required
              />
            </div>

            <div className="donation-field full-width">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the food and its condition..."
                minLength={5}
                maxLength={1000}
                rows={4}
                required
              />
            </div>

            <div className="donation-field">
              <label htmlFor="foodCategory">Food Category</label>
              <select
                id="foodCategory"
                name="foodCategory"
                value={form.foodCategory}
                onChange={handleChange}
                required
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>

            <div className="donation-field">
              <label htmlFor="quantity">Quantity</label>
              <input
                id="quantity"
                name="quantity"
                type="number"
                min="0.01"
                step="0.01"
                value={form.quantity}
                onChange={handleChange}
                placeholder="e.g. 10"
                required
              />
            </div>

            <div className="donation-field">
              <label htmlFor="unit">Measurement Unit</label>
              <select
                id="unit"
                name="unit"
                value={form.unit}
                onChange={handleChange}
                required
              >
                {units.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>

            <div className="donation-field">
              <label htmlFor="expiryDate">Expiry Date</label>
              <input
                id="expiryDate"
                name="expiryDate"
                type="date"
                min={getLocalDate()}
                value={form.expiryDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="donation-field full-width">
              <label htmlFor="pickupAddress">Pickup Address</label>
              <input
                id="pickupAddress"
                name="pickupAddress"
                value={form.pickupAddress}
                onChange={handleChange}
                placeholder="Enter collection address"
                maxLength={300}
                required
              />
            </div>

            <div className="donation-field">
              <label htmlFor="city">City</label>
              <input
                id="city"
                name="city"
                value={form.city}
                onChange={handleChange}
                maxLength={100}
                required
              />
            </div>

            <div className="donation-field">
              <label htmlFor="district">District</label>
              <input
                id="district"
                name="district"
                value={form.district}
                onChange={handleChange}
                maxLength={100}
                required
              />
            </div>
          </div>

          <div className="donation-form-buttons">
            <button
              type="submit"
              disabled={saving || !isApproved}
              className="donation-primary-button"
            >
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Donation'
                  : 'Publish Donation'}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="donation-cancel-button"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="donation-list-section">
        <div className="donation-section-heading">
          <div>
            <h3>Your Listings</h3>
            <p>Manage your previously published donations.</p>
          </div>
        </div>

        {loading ? (
          <p className="donation-empty">Loading donations...</p>
        ) : donations.length === 0 ? (
          <div className="donation-empty">
            <span>🥗</span>
            <h4>No donations yet</h4>
            <p>Your published donations will appear here.</p>
          </div>
        ) : (
          <div className="donation-list">
            {donations.map((donation) => (
              <article
                className="donation-item"
                key={donation.id}
              >
                <div className="donation-item-main">
                  <div className="donation-item-icon">🥗</div>

                  <div className="donation-item-info">
                    <h4>{donation.title}</h4>
                    <p>{donation.description}</p>

                    <div className="donation-meta">
                      <span>
                        {donation.quantity} {donation.unit}
                      </span>
                      <span>
                        {donation.city}, {donation.district}
                      </span>
                      <span>
                        Expires: {formatDate(donation.expiryDate)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="donation-item-bottom">
                  <span
                    className={`donation-status ${donation.status}`}
                  >
                    {donation.status}
                  </span>

                  <div className="donation-item-actions">
                    {donation.status !== 'expired' &&
                      donation.status !== 'removed' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleEdit(donation)}
                            disabled={!isApproved}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleStatusChange(donation)}
                            disabled={!isApproved}
                          >
                            {donation.status === 'available'
                              ? 'Mark Unavailable'
                              : 'Make Available'}
                          </button>
                        </>
                      )}

                    <button
                      type="button"
                      className="remove-donation-button"
                      onClick={() => handleRemove(donation.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default DonationsPage
