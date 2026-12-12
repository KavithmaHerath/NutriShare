
import { useEffect, useState } from 'react'

import DashboardOverview from '../../components/DashboardOverview'
import api from '../../services/api'

const VolunteerDashboard = () => {
  const [deliveries, setDeliveries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // The overview uses the same assigned-deliveries endpoint as the list page.
  useEffect(() => {
    const fetchDeliveries = async () => {
      try {
        const response = await api.get('/deliveries/mine')
        setDeliveries(response.data.deliveries || [])
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load your delivery statistics.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchDeliveries()
  }, [])

  const assignedCount = deliveries.filter((delivery) =>
    ['assigned', 'picked_up', 'in_transit'].includes(delivery.status)
  ).length

  const pendingPickupCount = deliveries.filter(
    (delivery) => delivery.status === 'assigned'
  ).length

  const inProgressCount = deliveries.filter((delivery) =>
    ['picked_up', 'in_transit'].includes(delivery.status)
  ).length

  const completedCount = deliveries.filter(
    (delivery) => delivery.status === 'delivered'
  ).length

  return (
    <>
      {error && (
        <div
          role="alert"
          style={{
            marginBottom: '18px',
            padding: '12px 15px',
            borderRadius: '10px',
            background: '#fff5f1',
            border: '1px solid #f0d4cc',
            color: '#9a4938',
            fontSize: '12px',
          }}
        >
          {error}
        </div>
      )}

      <DashboardOverview
        title="Welcome to Your Volunteer Dashboard"
        description="Manage your assigned food collections and keep delivery progress up to date."
        stats={[
          {
            icon: '📦',
            label: 'Active Deliveries',
            value: loading ? '…' : String(assignedCount),
            description: 'Assigned and not yet completed',
          },
          {
            icon: '⏳',
            label: 'Pending Pickups',
            value: loading ? '…' : String(pendingPickupCount),
            description: 'Waiting for collection',
          },
          {
            icon: '🚚',
            label: 'In Progress',
            value: loading ? '…' : String(inProgressCount),
            description: 'Picked up or on the way',
          },
          {
            icon: '✓',
            label: 'Completed',
            value: loading ? '…' : String(completedCount),
            description: 'Successfully delivered',
          },
        ]}
        actions={[
          {
            icon: '📦',
            title: 'My Deliveries',
            description: 'View assigned collections, locations and delivery details.',
            to: '/dashboard/volunteer/deliveries',
          },
          {
            icon: '👤',
            title: 'Edit Profile',
            description: 'Keep your contact and account information up to date.',
            to: '/dashboard/volunteer/profile',
          },
        ]}
      />
    </>
  )
}

export default VolunteerDashboard
