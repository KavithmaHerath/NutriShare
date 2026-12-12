
// frontend/src/components/DashboardLayout.jsx

import { useState } from 'react'
import {
  LayoutDashboard,
  LogOut,
  Home,
  Leaf,
  Package,
  Inbox,
  UserRound,
  AlertCircle,
  Truck,
  Users,
  UserCheck,
  ClipboardList,
  ChartNoAxesCombined,
  Bell,
} from 'lucide-react'

import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import '../styles/dashboards/Dashboard.css'

const roleLabels = {
  donor: 'Food Donor',
  charity: 'Charity Organization',
  volunteer: 'Volunteer',
  community_member: 'Community Member',
  admin: 'Administrator',
}

const DashboardLayout = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [logoutError, setLogoutError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  // Community members use the community dashboard URL.
  const dashboardName =
    user?.role === 'community_member' ? 'community' : user?.role

  const isAdmin = user?.role === 'admin'

  // Log out the current user.
  const handleLogout = async () => {
    if (loggingOut) return

    setLogoutError('')
    setLoggingOut(true)

    try {
      await logout()
      navigate('/login', { replace: true })
    } catch {
      setLogoutError('Unable to log out. Please try again.')
    } finally {
      setLoggingOut(false)
    }
  }

  // Shared active-link styling.
  const sidebarLinkClass = ({ isActive }) =>
    `sidebar-link${isActive ? ' active' : ''}`

  return (
    <div className="dashboard-shell">
      {/* SIDEBAR */}
      <aside className="dashboard-sidebar">

        {/* NutriShare brand */}
        <NavLink to="/" className="dashboard-brand">
          <span className="dashboard-brand-icon">
            <Leaf size={20} />
          </span>
          <span>NutriShare</span>
        </NavLink>

        {/* Signed-in user */}
        <div className="sidebar-account">
          <div className="account-avatar">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>

          <div>
            <p className="account-name">{user?.name || 'User'}</p>
            <p className="account-role">
              {roleLabels[user?.role] || 'Member'}
            </p>
          </div>
        </div>

        <p className="sidebar-heading">
          {isAdmin ? 'ADMINISTRATION' : 'WORKSPACE'}
        </p>

        <nav
          className="sidebar-navigation"
          aria-label="Workspace navigation"
        >
          {/* OVERVIEW - available to every role */}
          <NavLink
            to={`/dashboard/${dashboardName}`}
            end
            className={sidebarLinkClass}
          >
            <LayoutDashboard size={17} />
            <span>Overview</span>
          </NavLink>

          {/* ==========================================
              ADMINISTRATOR NAVIGATION
          ========================================== */}
          {isAdmin && (
            <>
              <p className="sidebar-heading">PLATFORM MANAGEMENT</p>

              <NavLink
                to="/dashboard/admin/users"
                className={sidebarLinkClass}
              >
                <Users size={17} />
                <span>User Management</span>
              </NavLink>

              <NavLink
                to="/dashboard/admin/approvals"
                className={sidebarLinkClass}
              >
                <UserCheck size={17} />
                <span>Account Approvals</span>
              </NavLink>

              <NavLink
                to="/dashboard/admin/donations"
                className={sidebarLinkClass}
              >
                <Package size={17} />
                <span>Donation Management</span>
              </NavLink>

              <NavLink
                to="/dashboard/admin/requests"
                className={sidebarLinkClass}
              >
                <ClipboardList size={17} />
                <span>Request Management</span>
              </NavLink>

              <NavLink
                to="/dashboard/admin/deliveries"
                className={sidebarLinkClass}
              >
                <Truck size={17} />
                <span>Delivery Management</span>
              </NavLink>

              <p className="sidebar-heading">SYSTEM</p>

              <NavLink
                to="/dashboard/admin/reports"
                className={sidebarLinkClass}
              >
                <ChartNoAxesCombined size={17} />
                <span>Reports & Analytics</span>
              </NavLink>

              <NavLink
                to="/dashboard/admin/notifications"
                className={sidebarLinkClass}
              >
                <Bell size={17} />
                <span>Notifications</span>
              </NavLink>

              <NavLink
                to="/dashboard/admin/profile"
                className={sidebarLinkClass}
              >
                <UserRound size={17} />
                <span>My Profile</span>
              </NavLink>
            </>
          )}

          {/* ==========================================
              DONOR NAVIGATION
          ========================================== */}
          {user?.role === 'donor' && (
            <>
              <NavLink
                to="/dashboard/donor/donations"
                className={sidebarLinkClass}
              >
                <Package size={17} />
                <span>My Donations</span>
              </NavLink>

              <NavLink
                to="/dashboard/donor/requests"
                className={sidebarLinkClass}
              >
                <Inbox size={17} />
                <span>Incoming Requests</span>
              </NavLink>

              <NavLink
                to="/dashboard/donor/profile"
                className={sidebarLinkClass}
              >
                <UserRound size={17} />
                <span>Edit Profile</span>
              </NavLink>
            </>
          )}

          {/* ==========================================
              CHARITY NAVIGATION
          ========================================== */}
          {user?.role === 'charity' && (
            <>
              <NavLink
                to="/discover-food"
                className={sidebarLinkClass}
              >
                <Package size={17} />
                <span>Find Food</span>
              </NavLink>

              <NavLink
                to="/dashboard/charity/requests"
                className={sidebarLinkClass}
              >
                <Inbox size={17} />
                <span>My Requests</span>
              </NavLink>

              <NavLink
                to="/dashboard/charity/profile"
                className={sidebarLinkClass}
              >
                <UserRound size={17} />
                <span>Edit Profile</span>
              </NavLink>
            </>
          )}

          {/* ==========================================
              VOLUNTEER NAVIGATION
          ========================================== */}
          {user?.role === 'volunteer' && (
            <>
              <NavLink
                to="/dashboard/volunteer/deliveries"
                className={sidebarLinkClass}
              >
                <Truck size={17} />
                <span>My Deliveries</span>
              </NavLink>

              <NavLink
                to="/dashboard/volunteer/profile"
                className={sidebarLinkClass}
              >
                <UserRound size={17} />
                <span>Edit Profile</span>
              </NavLink>
            </>
          )}

          {/* ==========================================
              COMMUNITY MEMBER NAVIGATION
          ========================================== */}
          {user?.role === 'community_member' && (
            <>
              <NavLink
                to="/discover-food"
                className={sidebarLinkClass}
              >
                <Package size={17} />
                <span>Find Food</span>
              </NavLink>

              <NavLink
                to="/dashboard/community/profile"
                className={sidebarLinkClass}
              >
                <UserRound size={17} />
                <span>Edit Profile</span>
              </NavLink>
            </>
          )}

          {/* Website home */}
          <NavLink to="/" className="sidebar-link">
            <Home size={17} />
            <span>Website Home</span>
          </NavLink>
        </nav>

        {/* SIDEBAR BOTTOM */}
        <div className="sidebar-bottom">
          {logoutError && (
            <p className="sidebar-logout-error" role="alert">
              <AlertCircle size={15} />
              {logoutError}
            </p>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="sidebar-logout"
            disabled={loggingOut}
          >
            <LogOut size={17} />
            <span>{loggingOut ? 'Signing out...' : 'Sign Out'}</span>
          </button>
        </div>
      </aside>

      {/* MAIN DASHBOARD */}
      <main className="dashboard-main">

        {/* TOP HEADER */}
        <header className="dashboard-topbar">
          <div>
            <p className="topbar-label">
              {isAdmin
                ? 'NUTRISHARE ADMINISTRATION'
                : 'NUTRISHARE WORKSPACE'}
            </p>

            <h1>
              {isAdmin ? 'Admin Workspace' : 'Dashboard'}
            </h1>
          </div>

          <div className="topbar-user">
            <span>{user?.name || 'User'}</span>

            <div className="topbar-avatar">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
          </div>
        </header>

        {/* ACTIVE PAGE CONTENT */}
        <div className="dashboard-content">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default DashboardLayout
