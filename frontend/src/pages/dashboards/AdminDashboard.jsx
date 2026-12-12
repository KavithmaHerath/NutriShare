import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Bell,
  Check,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  HeartHandshake,
  Package,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Truck,
  Users,
  X,
} from 'lucide-react'
import api from '../../services/api'
import '../../styles/dashboards/AdminDashboard.css'

const PAGE_SIZE = 10

const sectionFromPath = (pathname) => {
  const lastPart = pathname.split('/').filter(Boolean).pop()

  const allowed = [
    'users',
    'approvals',
    'donations',
    'requests',
    'deliveries',
    'reports',
    'notifications',
  ]

  return allowed.includes(lastPart) ? lastPart : 'overview'
}

const formatDate = (value) => {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const formatStatus = (value) => {
  if (!value) return 'Unknown'
  return value.replaceAll('_', ' ')
}

const statusClass = (value) => {
  const normalized = String(value || '').toLowerCase()

  if (
    ['approved', 'active', 'available', 'delivered', 'fulfilled'].includes(
      normalized
    )
  ) {
    return 'status-positive'
  }

  if (
    ['pending', 'assigned', 'picked_up', 'in_transit', 'unavailable'].includes(
      normalized
    )
  ) {
    return 'status-pending'
  }

  if (
    ['rejected', 'suspended', 'failed', 'removed', 'expired', 'cancelled'].includes(
      normalized
    )
  ) {
    return 'status-negative'
  }

  return 'status-neutral'
}

const StatCard = ({ icon: Icon, label, value, note }) => (
  <article className="admin-stat-card">
    <div className="admin-stat-icon">
      <Icon size={20} />
    </div>
    <div className="admin-stat-content">
      <span>{label}</span>
      <strong>{value ?? 0}</strong>
      {note && <small>{note}</small>}
    </div>
  </article>
)

const StatusBadge = ({ value }) => (
  <span className={`admin-status-badge ${statusClass(value)}`}>
    {formatStatus(value)}
  </span>
)

const EmptyState = ({ title, description }) => (
  <div className="admin-empty-state">
    <ClipboardList size={30} />
    <strong>{title}</strong>
    <p>{description}</p>
  </div>
)

const LoadingState = () => (
  <div className="admin-loading">
    <RefreshCw size={20} className="admin-spin" />
    <span>Loading records...</span>
  </div>
)

const ErrorMessage = ({ message, onRetry }) => (
  <div className="admin-error">
    <AlertCircle size={19} />
    <span>{message}</span>
    {onRetry && (
      <button type="button" onClick={onRetry}>
        Try again
      </button>
    )}
  </div>
)

export default function AdminDashboard() {
  const location = useLocation()
  const navigate = useNavigate()
  const activeSection = sectionFromPath(location.pathname)

  const [stats, setStats] = useState(null)
  const [pendingUsers, setPendingUsers] = useState([])
  const [users, setUsers] = useState([])
  const [donations, setDonations] = useState([])
  const [requests, setRequests] = useState([])
  const [deliveries, setDeliveries] = useState([])
  const [reports, setReports] = useState(null)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  // NEW: approved and active volunteers available for delivery assignment.
  const [eligibleVolunteers, setEligibleVolunteers] = useState([])

  // NEW: stores the volunteer selected for each delivery row.
  const [selectedVolunteerByDelivery, setSelectedVolunteerByDelivery] =
    useState({})

  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [accountFilter, setAccountFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const [announcementTitle, setAnnouncementTitle] = useState('')
  const [announcementMessage, setAnnouncementMessage] = useState('')
  const [sendingAnnouncement, setSendingAnnouncement] = useState(false)

  const goTo = (section) => {
    navigate(
      section === 'overview'
        ? '/dashboard/admin'
        : `/dashboard/admin/${section}`
    )
  }

  const clearMessages = () => {
    setError('')
    setNotice('')
  }

  const loadOverview = useCallback(async () => {
    const [statsResponse, pendingResponse] = await Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/users/pending'),
    ])

    setStats(statsResponse.data.stats)
    setPendingUsers(pendingResponse.data.users || [])
  }, [])

  const loadUsers = useCallback(async () => {
    const response = await api.get('/admin/users', {
      params: {
        page,
        limit: PAGE_SIZE,
        search: search.trim() || undefined,
        role: roleFilter,
        accountStatus: accountFilter,
      },
    })

    setUsers(response.data.users || [])
    setTotalPages(Math.max(1, response.data.totalPages || 1))
  }, [page, search, roleFilter, accountFilter])

  const loadDonations = useCallback(async () => {
    const response = await api.get('/admin/donations', {
      params: {
        page,
        limit: PAGE_SIZE,
        status: statusFilter,
      },
    })

    setDonations(response.data.donations || [])
    setTotalPages(Math.max(1, response.data.totalPages || 1))
  }, [page, statusFilter])

  const loadRequests = useCallback(async () => {
    const response = await api.get('/admin/requests', {
      params: {
        page,
        limit: PAGE_SIZE,
        status: statusFilter,
      },
    })

    setRequests(response.data.requests || [])
    setTotalPages(Math.max(1, response.data.totalPages || 1))
  }, [page, statusFilter])

  const loadDeliveries = useCallback(async () => {
    const response = await api.get('/admin/deliveries', {
      params: {
        page,
        limit: PAGE_SIZE,
        status: statusFilter,
      },
    })

    setDeliveries(response.data.deliveries || [])
    setTotalPages(Math.max(1, response.data.totalPages || 1))
  }, [page, statusFilter])

  // NEW: fetch only volunteers who are approved and active.
  const loadEligibleVolunteers = useCallback(async () => {
    const response = await api.get('/admin/volunteers/eligible')

    setEligibleVolunteers(response.data.volunteers || [])
  }, [])

  const loadReports = useCallback(async () => {
    const response = await api.get('/admin/reports')
    setReports(response.data.reports)
  }, [])

  const loadNotifications = useCallback(async () => {
    const response = await api.get('/admin/notifications', {
      params: { page, limit: PAGE_SIZE },
    })

    setNotifications(response.data.notifications || [])
    setUnreadCount(response.data.unreadCount || 0)
    setTotalPages(Math.max(1, response.data.totalPages || 1))
  }, [page])

  const loadCurrentSection = useCallback(async () => {
    setLoading(true)
    setError('')
    setNotice('')

    try {
      if (activeSection === 'overview') {
        await loadOverview()
      } else if (activeSection === 'approvals') {
        const response = await api.get('/admin/users/pending')
        setPendingUsers(response.data.users || [])
      } else if (activeSection === 'users') {
        await loadUsers()
      } else if (activeSection === 'donations') {
        await loadDonations()
      } else if (activeSection === 'requests') {
        await loadRequests()
      } else if (activeSection === 'deliveries') {
        // NEW: load delivery records and eligible volunteers together.
        await Promise.all([
          loadDeliveries(),
          loadEligibleVolunteers(),
        ])
      } else if (activeSection === 'reports') {
        await loadReports()
      } else if (activeSection === 'notifications') {
        await loadNotifications()
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Could not load this admin section. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [
    activeSection,
    loadOverview,
    loadUsers,
    loadDonations,
    loadRequests,
    loadDeliveries,
    loadEligibleVolunteers,
    loadReports,
    loadNotifications,
  ])

  useEffect(() => {
    loadCurrentSection()
  }, [loadCurrentSection])

  useEffect(() => {
    setPage(1)
  }, [activeSection, search, roleFilter, accountFilter, statusFilter])

  const reviewUser = async (userId, status) => {
    const action = status === 'approved' ? 'approve' : 'reject'

    if (!window.confirm(`Are you sure you want to ${action} this account?`)) {
      return
    }

    clearMessages()
    setActionLoading(true)

    try {
      await api.patch(`/admin/users/${userId}/verification`, { status })
      setNotice(`Account ${status} successfully.`)

      if (activeSection === 'overview') {
        await loadOverview()
      } else {
        const response = await api.get('/admin/users/pending')
        setPendingUsers(response.data.users || [])
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not review this account.')
    } finally {
      setActionLoading(false)
    }
  }

  const changeAccountStatus = async (user) => {
    const nextStatus =
      user.accountStatus === 'suspended' ? 'active' : 'suspended'

    const action = nextStatus === 'suspended' ? 'suspend' : 'reactivate'

    if (!window.confirm(`Are you sure you want to ${action} this account?`)) {
      return
    }

    clearMessages()
    setActionLoading(true)

    try {
      await api.patch(`/admin/users/${user.id}/account-status`, {
        status: nextStatus,
      })

      setNotice(`Account ${nextStatus} successfully.`)
      await loadUsers()
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not update this account.'
      )
    } finally {
      setActionLoading(false)
    }
  }

  // NEW: update the selected volunteer for one delivery row.
  const handleVolunteerSelection = (deliveryId, volunteerId) => {
    setSelectedVolunteerByDelivery((current) => ({
      ...current,
      [deliveryId]: volunteerId,
    }))
  }

  // NEW: assign or reassign a volunteer to a delivery.
  const assignVolunteer = async (delivery) => {
    const volunteerId =
      selectedVolunteerByDelivery[delivery.id] || ''

    if (!volunteerId) {
      setError('Please select a volunteer before assigning the delivery.')
      return
    }

    // Do not allow assignment after a delivery has progressed.
    if (!['pending', 'assigned'].includes(delivery.status)) {
      setError(
        'Volunteers can only be assigned while a delivery is pending or assigned.'
      )
      return
    }

    clearMessages()
    setActionLoading(true)

    try {
      const response = await api.patch(
        `/admin/deliveries/${delivery.id}/assign`,
        {
          volunteerId: Number(volunteerId),
        }
      )

      setNotice(
        response.data.message ||
          'Volunteer assigned successfully.'
      )

      // Refresh delivery records and overview statistics after assignment.
      await Promise.all([
        loadDeliveries(),
        loadOverview(),
      ])
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Could not assign this volunteer. Please try again.'
      )
    } finally {
      setActionLoading(false)
    }
  }

  const markNotificationRead = async (notificationId) => {
    clearMessages()

    try {
      await api.patch(`/admin/notifications/${notificationId}/read`)
      await loadNotifications()
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not update the notification.'
      )
    }
  }

  const sendAnnouncement = async (event) => {
    event.preventDefault()
    clearMessages()

    if (!announcementTitle.trim() || !announcementMessage.trim()) {
      setError('Please enter both a title and a message.')
      return
    }

    setSendingAnnouncement(true)

    try {
      const response = await api.post('/admin/notifications/broadcast', {
        title: announcementTitle.trim(),
        message: announcementMessage.trim(),
      })

      setNotice(
        response.data.message ||
          `Announcement sent to ${response.data.sentCount || 0} users.`
      )
      setAnnouncementTitle('')
      setAnnouncementMessage('')
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not send the announcement.'
      )
    } finally {
      setSendingAnnouncement(false)
    }
  }

  const refresh = () => loadCurrentSection()

  const changePage = (nextPage) => {
    setPage(Math.min(totalPages, Math.max(1, nextPage)))
  }

  const titleMap = {
    overview: 'Platform overview',
    users: 'User management',
    approvals: 'Account approvals',
    donations: 'Donation management',
    requests: 'Request management',
    deliveries: 'Delivery management',
    reports: 'Reports & analytics',
    notifications: 'Notifications',
  }

  const descriptionMap = {
    overview: 'A clear view of activity across NutriShare.',
    users: 'Review and manage registered platform accounts.',
    approvals: 'Review donor, charity and volunteer applications.',
    donations: 'Monitor food donations listed on the platform.',
    requests: 'Track requests submitted for available donations.',
    deliveries: 'Monitor delivery progress and assign approved volunteers.',
    reports: 'Explore platform totals and current status breakdowns.',
    notifications: 'Review admin alerts and send platform announcements.',
  }

  return (
    <div className="admin-dashboard">
      <header className="admin-page-header">
        <div>
          <span className="admin-eyebrow">NUTRISHARE ADMINISTRATION</span>
          <h1>{titleMap[activeSection]}</h1>
          <p>{descriptionMap[activeSection]}</p>
        </div>

        <button
          type="button"
          className="admin-refresh-button"
          onClick={refresh}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? 'admin-spin' : ''} />
          Refresh
        </button>
      </header>

      {notice && (
        <div className="admin-notice">
          <CheckCircle size={18} />
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Dismiss"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {error && <ErrorMessage message={error} onRetry={refresh} />}

      {loading ? (
        <LoadingState />
      ) : (
        <>
          {activeSection === 'overview' && (
            <OverviewSection
              stats={stats}
              pendingUsers={pendingUsers}
              onNavigate={goTo}
              onReview={reviewUser}
              actionLoading={actionLoading}
            />
          )}

          {activeSection === 'approvals' && (
            <ApprovalsSection
              users={pendingUsers}
              onReview={reviewUser}
              actionLoading={actionLoading}
            />
          )}

          {activeSection === 'users' && (
            <UsersSection
              users={users}
              search={search}
              setSearch={setSearch}
              roleFilter={roleFilter}
              setRoleFilter={setRoleFilter}
              accountFilter={accountFilter}
              setAccountFilter={setAccountFilter}
              onStatusChange={changeAccountStatus}
              actionLoading={actionLoading}
              page={page}
              totalPages={totalPages}
              onPageChange={changePage}
            />
          )}

          {activeSection === 'donations' && (
            <DonationsSection
              donations={donations}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              page={page}
              totalPages={totalPages}
              onPageChange={changePage}
            />
          )}

          {activeSection === 'requests' && (
            <RequestsSection
              requests={requests}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              page={page}
              totalPages={totalPages}
              onPageChange={changePage}
            />
          )}

          {activeSection === 'deliveries' && (
            <DeliveriesSection
              deliveries={deliveries}
              eligibleVolunteers={eligibleVolunteers}
              selectedVolunteerByDelivery={selectedVolunteerByDelivery}
              onVolunteerChange={handleVolunteerSelection}
              onAssign={assignVolunteer}
              actionLoading={actionLoading}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              page={page}
              totalPages={totalPages}
              onPageChange={changePage}
            />
          )}

          {activeSection === 'reports' && <ReportsSection reports={reports} />}

          {activeSection === 'notifications' && (
            <NotificationsSection
              notifications={notifications}
              unreadCount={unreadCount}
              onMarkRead={markNotificationRead}
              title={announcementTitle}
              setTitle={setAnnouncementTitle}
              message={announcementMessage}
              setMessage={setAnnouncementMessage}
              onSend={sendAnnouncement}
              sending={sendingAnnouncement}
              page={page}
              totalPages={totalPages}
              onPageChange={changePage}
            />
          )}
        </>
      )}
    </div>
  )
}

function OverviewSection({
  stats,
  pendingUsers,
  onNavigate,
  onReview,
  actionLoading,
}) {
  const values = stats || {}

  return (
    <>
      <section className="admin-stats-grid">
        <StatCard
          icon={Users}
          label="Total accounts"
          value={values.totalUsers}
          note={`${values.activeUsers || 0} active accounts`}
        />
        <StatCard
          icon={ShieldCheck}
          label="Awaiting approval"
          value={values.pendingVerifications}
          note="Donor, charity and volunteer"
        />
        <StatCard
          icon={Package}
          label="Total donations"
          value={values.totalDonations}
          note={`${values.availableDonations || 0} currently available`}
        />
        <StatCard
          icon={HeartHandshake}
          label="Donation requests"
          value={values.totalRequests}
          note={`${values.pendingRequests || 0} awaiting review`}
        />
        <StatCard
          icon={Truck}
          label="Total deliveries"
          value={values.totalDeliveries}
          note={`${values.deliveredDeliveries || 0} delivered`}
        />
        <StatCard
          icon={Activity}
          label="Active accounts"
          value={values.activeUsers}
          note={`${values.suspendedUsers || 0} suspended accounts`}
        />
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <h2>Applications awaiting review</h2>
            <p>These accounts are waiting for verification.</p>
          </div>
          <button
            type="button"
            className="admin-text-button"
            onClick={() => onNavigate('approvals')}
          >
            View all <ArrowRight size={16} />
          </button>
        </div>

        {pendingUsers.length === 0 ? (
          <EmptyState
            title="No applications waiting"
            description="There are currently no pending donor, charity or volunteer applications."
          />
        ) : (
          <div className="admin-approval-list">
            {pendingUsers.slice(0, 5).map((user) => (
              <div className="admin-approval-row" key={user.id}>
                <div className="admin-user-avatar">
                  {(user.name || '?').charAt(0).toUpperCase()}
                </div>
                <div className="admin-approval-info">
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                  <small>
                    {formatStatus(user.role)} · {user.city || 'Location not provided'}
                  </small>
                </div>
                <div className="admin-row-actions">
                  <button
                    type="button"
                    className="admin-icon-button approve"
                    onClick={() => onReview(user.id, 'approved')}
                    disabled={actionLoading}
                    title="Approve account"
                  >
                    <Check size={17} />
                  </button>
                  <button
                    type="button"
                    className="admin-icon-button reject"
                    onClick={() => onReview(user.id, 'rejected')}
                    disabled={actionLoading}
                    title="Reject account"
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <h2>Administration shortcuts</h2>
            <p>Go directly to a platform management area.</p>
          </div>
        </div>

        <div className="admin-shortcut-grid">
          <button type="button" onClick={() => onNavigate('users')}>
            <Users size={20} />
            <span>User management</span>
            <ArrowRight size={16} />
          </button>
          <button type="button" onClick={() => onNavigate('donations')}>
            <Package size={20} />
            <span>Donation monitoring</span>
            <ArrowRight size={16} />
          </button>
          <button type="button" onClick={() => onNavigate('requests')}>
            <ClipboardList size={20} />
            <span>Request monitoring</span>
            <ArrowRight size={16} />
          </button>
          <button type="button" onClick={() => onNavigate('deliveries')}>
            <Truck size={20} />
            <span>Delivery monitoring</span>
            <ArrowRight size={16} />
          </button>
          <button type="button" onClick={() => onNavigate('reports')}>
            <Activity size={20} />
            <span>Reports & analytics</span>
            <ArrowRight size={16} />
          </button>
          <button type="button" onClick={() => onNavigate('notifications')}>
            <Bell size={20} />
            <span>Notifications</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </>
  )
}

function ApprovalsSection({ users, onReview, actionLoading }) {
  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <h2>Pending account applications</h2>
          <p>Review the account details before approving or rejecting.</p>
        </div>
        <span className="admin-count-pill">{users.length} pending</span>
      </div>

      {users.length === 0 ? (
        <EmptyState
          title="All caught up"
          description="There are no pending accounts to review."
        />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Account type</th>
                <th>Contact</th>
                <th>Location</th>
                <th>Submitted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <strong>{user.name}</strong>
                    <small>{user.email}</small>
                  </td>
                  <td>{formatStatus(user.role)}</td>
                  <td>{user.phone || '—'}</td>
                  <td>
                    {[user.city, user.district].filter(Boolean).join(', ') || '—'}
                  </td>
                  <td>{formatDate(user.createdAt)}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="admin-action-button approve"
                        onClick={() => onReview(user.id, 'approved')}
                        disabled={actionLoading}
                      >
                        <Check size={15} /> Approve
                      </button>
                      <button
                        type="button"
                        className="admin-action-button reject"
                        onClick={() => onReview(user.id, 'rejected')}
                        disabled={actionLoading}
                      >
                        <X size={15} /> Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

function UsersSection({
  users,
  search,
  setSearch,
  roleFilter,
  setRoleFilter,
  accountFilter,
  setAccountFilter,
  onStatusChange,
  actionLoading,
  page,
  totalPages,
  onPageChange,
}) {
  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <h2>Registered accounts</h2>
          <p>Search accounts and manage their access to NutriShare.</p>
        </div>
      </div>

      <div className="admin-filters">
        <label className="admin-search-field">
          <Search size={17} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email or location"
          />
        </label>

        <select
          value={roleFilter}
          onChange={(event) => setRoleFilter(event.target.value)}
          aria-label="Filter by role"
        >
          <option value="all">All account types</option>
          <option value="donor">Donors</option>
          <option value="charity">Charities</option>
          <option value="volunteer">Volunteers</option>
          <option value="community_member">Community members</option>
        </select>

        <select
          value={accountFilter}
          onChange={(event) => setAccountFilter(event.target.value)}
          aria-label="Filter by account status"
        >
          <option value="all">All account statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {users.length === 0 ? (
        <EmptyState
          title="No accounts found"
          description="Try changing your search or filters."
        />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Verification</th>
                <th>Account status</th>
                <th>Joined</th>
                <th>Manage</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <strong>{user.name}</strong>
                    <small>{user.email}</small>
                  </td>
                  <td>{formatStatus(user.role)}</td>
                  <td>
                    <StatusBadge value={user.verificationStatus} />
                  </td>
                  <td>
                    <StatusBadge value={user.accountStatus} />
                  </td>
                  <td>{formatDate(user.createdAt)}</td>
                  <td>
                    <button
                      type="button"
                      className={`admin-action-button ${
                        user.accountStatus === 'suspended'
                          ? 'approve'
                          : 'reject'
                      }`}
                      onClick={() => onStatusChange(user)}
                      disabled={actionLoading}
                    >
                      {user.accountStatus === 'suspended'
                        ? 'Reactivate'
                        : 'Suspend'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
    </section>
  )
}

function DonationsSection({
  donations,
  statusFilter,
  setStatusFilter,
  page,
  totalPages,
  onPageChange,
}) {
  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <h2>All food donations</h2>
          <p>Monitor listings and their current availability.</p>
        </div>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter donations by status"
        >
          <option value="all">All statuses</option>
          <option value="available">Available</option>
          <option value="unavailable">Unavailable</option>
          <option value="removed">Removed</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      {donations.length === 0 ? (
        <EmptyState
          title="No donations found"
          description="There are no donation records matching this filter."
        />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Donation</th>
                <th>Donor</th>
                <th>Category</th>
                <th>Quantity</th>
                <th>Location</th>
                <th>Expiry</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {donations.map((donation) => (
                <tr key={donation.id}>
                  <td>
                    <strong>{donation.title}</strong>
                    <small>#{donation.id}</small>
                  </td>
                  <td>
                    {donation.donorUser?.name || 'Unknown donor'}
                    <small>{donation.donorUser?.email || ''}</small>
                  </td>
                  <td>{formatStatus(donation.foodCategory)}</td>
                  <td>
                    {donation.quantity} {donation.unit}
                  </td>
                  <td>
                    {[donation.city, donation.district]
                      .filter(Boolean)
                      .join(', ') || '—'}
                  </td>
                  <td>{formatDate(donation.expiryDate)}</td>
                  <td>
                    <StatusBadge value={donation.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
    </section>
  )
}

function RequestsSection({
  requests,
  statusFilter,
  setStatusFilter,
  page,
  totalPages,
  onPageChange,
}) {
  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <h2>Donation requests</h2>
          <p>Review the requests submitted for donation listings.</p>
        </div>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter requests by status"
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
          <option value="fulfilled">Fulfilled</option>
        </select>
      </div>

      {requests.length === 0 ? (
        <EmptyState
          title="No requests found"
          description="There are no donation requests matching this filter."
        />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Donation</th>
                <th>Requester</th>
                <th>Donor</th>
                <th>Quantity requested</th>
                <th>Submitted</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request.id}>
                  <td>
                    <strong>
                      {request.donationRecord?.title || 'Donation unavailable'}
                    </strong>
                    <small>Request #{request.id}</small>
                  </td>
                  <td>
                    {request.requesterUser?.name || 'Unknown'}
                    <small>{request.requesterUser?.email || ''}</small>
                  </td>
                  <td>{request.donationRecord?.donorUser?.name || '—'}</td>
                  <td>{request.requestedQuantity}</td>
                  <td>{formatDate(request.createdAt)}</td>
                  <td>
                    <StatusBadge value={request.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
    </section>
  )
}

// UPDATED: deliveries now include volunteer assignment controls.
function DeliveriesSection({
  deliveries,
  eligibleVolunteers,
  selectedVolunteerByDelivery,
  onVolunteerChange,
  onAssign,
  actionLoading,
  statusFilter,
  setStatusFilter,
  page,
  totalPages,
  onPageChange,
}) {
  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <h2>Delivery records</h2>
          <p>
            Track delivery progress and assign approved, active volunteers.
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter deliveries by status"
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="assigned">Assigned</option>
          <option value="picked_up">Picked up</option>
          <option value="in_transit">In transit</option>
          <option value="delivered">Delivered</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {deliveries.length === 0 ? (
        <EmptyState
          title="No deliveries found"
          description="There are no delivery records matching this filter."
        />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Delivery</th>
                <th>Donation</th>
                <th>Volunteer</th>
                <th>Assigned by</th>
                <th>Pickup</th>
                <th>Delivery</th>
                <th>Status</th>
                <th>Assignment</th>
              </tr>
            </thead>

            <tbody>
              {deliveries.map((delivery) => {
                // Assignment is allowed only before collection begins.
                const canAssign = ['pending', 'assigned'].includes(
                  delivery.status
                )

                // Use the currently assigned volunteer as the initial selection.
                const currentVolunteerIsEligible = eligibleVolunteers.some(
                  (volunteer) =>
                    String(volunteer.id) === String(delivery.volunteer)
                )

                const selectedVolunteer =
                  selectedVolunteerByDelivery[delivery.id] ??
                  (currentVolunteerIsEligible
                    ? String(delivery.volunteer)
                    : '')

                return (
                  <tr key={delivery.id}>
                    <td>#{delivery.id}</td>

                    <td>
                      {delivery.donationRecord?.title || '—'}
                      {delivery.requestRecord?.requestedQuantity && (
                        <small>
                          Requested: {delivery.requestRecord.requestedQuantity}
                        </small>
                      )}
                    </td>

                    <td>
                      {delivery.volunteerUser?.name || 'Not assigned'}
                      <small>{delivery.volunteerUser?.email || ''}</small>
                    </td>

                    <td>{delivery.assignedByUser?.name || '—'}</td>

                    <td>{formatDate(delivery.pickupTime)}</td>

                    <td>{formatDate(delivery.deliveryTime)}</td>

                    <td>
                      <StatusBadge value={delivery.status} />
                    </td>

                    <td>
                      {canAssign ? (
                        <div className="admin-delivery-assignment">
                          <select
                            value={selectedVolunteer}
                            onChange={(event) =>
                              onVolunteerChange(
                                delivery.id,
                                event.target.value
                              )
                            }
                            disabled={
                              actionLoading || eligibleVolunteers.length === 0
                            }
                            aria-label={`Select volunteer for delivery ${delivery.id}`}
                          >
                            <option value="">Select volunteer</option>

                            {eligibleVolunteers.map((volunteer) => (
                              <option
                                key={volunteer.id}
                                value={String(volunteer.id)}
                              >
                                {volunteer.name}
                                {volunteer.city ? ` — ${volunteer.city}` : ''}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            className="admin-action-button approve admin-assign-button"
                            onClick={() => onAssign(delivery)}
                            disabled={
                              actionLoading ||
                              !selectedVolunteer ||
                              eligibleVolunteers.length === 0
                            }
                          >
                            {delivery.volunteer ? 'Reassign' : 'Assign'}
                          </button>

                          {eligibleVolunteers.length === 0 && (
                            <small className="admin-assignment-hint">
                              No eligible volunteers available.
                            </small>
                          )}
                        </div>
                      ) : (
                        <span className="admin-assignment-locked">
                          Assignment closed
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </section>
  )
}

function ReportsSection({ reports }) {
  if (!reports) {
    return (
      <EmptyState
        title="No report data"
        description="Report information is not available yet."
      />
    )
  }

  const groups = [
    { title: 'Accounts by type', rows: reports.usersByRole || [] },
    { title: 'Donations by status', rows: reports.donationsByStatus || [] },
    { title: 'Requests by status', rows: reports.requestsByStatus || [] },
    { title: 'Deliveries by status', rows: reports.deliveriesByStatus || [] },
  ]

  return (
    <div className="admin-reports-grid">
      {groups.map((group) => {
        const maxValue = Math.max(
          1,
          ...group.rows.map((item) => Number(item.count) || 0)
        )

        return (
          <section className="admin-panel admin-report-panel" key={group.title}>
            <div className="admin-panel-heading">
              <div>
                <h2>{group.title}</h2>
                <p>Current database totals</p>
              </div>
            </div>

            {group.rows.length === 0 ? (
              <p className="admin-muted">No records available.</p>
            ) : (
              <div className="admin-report-list">
                {group.rows.map((item) => (
                  <div className="admin-report-item" key={item.name}>
                    <div className="admin-report-label">
                      <span>{formatStatus(item.name)}</span>
                      <strong>{item.count}</strong>
                    </div>
                    <div className="admin-report-track">
                      <span
                        style={{
                          width: `${(Number(item.count) / maxValue) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )
      })}
      <p className="admin-report-footnote">
        These reports show current totals from the database. They are not
        historical trend charts.
      </p>
    </div>
  )
}

function NotificationsSection({
  notifications,
  unreadCount,
  onMarkRead,
  title,
  setTitle,
  message,
  setMessage,
  onSend,
  sending,
  page,
  totalPages,
  onPageChange,
}) {
  return (
    <div className="admin-notifications-layout">
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <h2>Admin inbox</h2>
            <p>Notifications addressed to your administrator account.</p>
          </div>
          <span className="admin-count-pill">{unreadCount} unread</span>
        </div>

        {notifications.length === 0 ? (
          <EmptyState
            title="No notifications yet"
            description="Admin notifications will appear here when they are sent to your account."
          />
        ) : (
          <div className="admin-notification-list">
            {notifications.map((notification) => (
              <article
                className={`admin-notification-item ${
                  notification.isRead ? '' : 'unread'
                }`}
                key={notification.id}
              >
                <div className="admin-notification-icon">
                  <Bell size={18} />
                </div>
                <div className="admin-notification-body">
                  <div className="admin-notification-title">
                    <strong>{notification.title}</strong>
                    {!notification.isRead && (
                      <span className="admin-unread-dot">Unread</span>
                    )}
                  </div>
                  <p>{notification.message}</p>
                  <small>
                    {formatStatus(notification.type)} ·{' '}
                    {formatDate(notification.createdAt)}
                  </small>
                </div>
                {!notification.isRead && (
                  <button
                    type="button"
                    className="admin-text-button"
                    onClick={() => onMarkRead(notification.id)}
                  >
                    <Check size={15} /> Mark read
                  </button>
                )}
              </article>
            ))}
          </div>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      </section>

      <section className="admin-panel admin-announcement-panel">
        <div className="admin-panel-heading">
          <div>
            <h2>Send an announcement</h2>
            <p>Send a system notification to all active non-admin accounts.</p>
          </div>
          <Send size={19} />
        </div>

        <form className="admin-announcement-form" onSubmit={onSend}>
          <label>
            Announcement title
            <input
              type="text"
              maxLength={120}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Platform update"
              required
            />
            <small>{title.length}/120 characters</small>
          </label>

          <label>
            Message
            <textarea
              rows={5}
              maxLength={500}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Write a clear announcement for NutriShare users..."
              required
            />
            <small>{message.length}/500 characters</small>
          </label>

          <button
            type="submit"
            className="admin-primary-button"
            disabled={sending}
          >
            <Send size={16} />
            {sending ? 'Sending...' : 'Send announcement'}
          </button>
        </form>
      </section>
    </div>
  )
}

function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null

  return (
    <div className="admin-pagination">
      <span>
        Page {page} of {totalPages}
      </span>
      <div>
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft size={17} />
        </button>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
        >
          <ChevronRight size={17} />
        </button>
      </div>
    </div>
  )
}