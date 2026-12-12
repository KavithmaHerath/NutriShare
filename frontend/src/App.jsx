
import { Route, Routes, useLocation } from 'react-router-dom'

import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import DashboardLayout from './components/DashboardLayout'
import ScrollToTop from './components/ScrollToTop'

import HomePage from './pages/HomePage'
import AboutPage from './pages/AboutPage'
import HowItWorksPage from './pages/HowItWorksPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import NotFoundPage from './pages/NotFoundPage'

import DonorDashboard from './pages/dashboards/DonorDashboard'
import CharityDashboard from './pages/dashboards/CharityDashboard'
import VolunteerDashboard from './pages/dashboards/VolunteerDashboard'
import CommunityDashboard from './pages/dashboards/CommunityDashboard'
import AdminDashboard from './pages/dashboards/AdminDashboard'

import DonationsPage from './pages/dashboards/DonationsPage'
import ProfilePage from './pages/dashboards/ProfilePage'
import CharityRequestsPage from './pages/dashboards/CharityRequestsPage'
import DonorRequestsPage from './pages/dashboards/DonorRequestsPage'
import VolunteerDeliveriesPage from './pages/dashboards/VolunteerDeliveriesPage'

import FoodDiscoveryPage from './pages/FoodDiscoveryPage'
import DonationDetailsPage from './pages/DonationDetailsPage'

import './App.css'

const App = () => {
  const location = useLocation()

  // Dashboard pages use their own sidebar layout
  // without the public navbar and footer.
  const isWorkspace = location.pathname.startsWith('/dashboard/')

  return (
    <div className="app-shell">

      {/* Automatically scroll to the top on page navigation */}
      <ScrollToTop />

      {!isWorkspace && <Navbar />}

      <div className="app-main">
        <div key={location.pathname} className="route-transition">

          <Routes>

            {/* ================= PUBLIC WEBSITE ================= */}

            <Route path="/" element={<HomePage />} />

            <Route path="/about" element={<AboutPage />} />

            <Route
              path="/how-it-works"
              element={<HowItWorksPage />}
            />

            {/* ================= AUTHENTICATION ================= */}

            <Route path="/login" element={<LoginPage />} />

            <Route path="/register" element={<RegisterPage />} />

            <Route
              path="/forgot-password"
              element={<ForgotPasswordPage />}
            />

            <Route
              path="/reset-password"
              element={<ResetPasswordPage />}
            />

            {/* ================= FOOD DISCOVERY ================= */}

            <Route
              path="/discover-food"
              element={<FoodDiscoveryPage />}
            />

            {/* ================= DONATION DETAILS ================= */}

            <Route
              path="/donations/:id"
              element={
                <ProtectedRoute
                  allowedRoles={['charity', 'community_member']}
                />
              }
            >
              <Route index element={<DonationDetailsPage />} />
            </Route>

            {/* ================= DONOR WORKSPACE ================= */}

            <Route element={<ProtectedRoute allowedRoles={['donor']} />}>
              <Route
                path="/dashboard/donor"
                element={<DashboardLayout />}
              >
                <Route index element={<DonorDashboard />} />

                <Route
                  path="donations"
                  element={<DonationsPage />}
                />

                <Route
                  path="requests"
                  element={<DonorRequestsPage />}
                />

                <Route
                  path="profile"
                  element={<ProfilePage />}
                />
              </Route>
            </Route>

            {/* ================= CHARITY WORKSPACE ================= */}

            <Route element={<ProtectedRoute allowedRoles={['charity']} />}>
              <Route
                path="/dashboard/charity"
                element={<DashboardLayout />}
              >
                <Route index element={<CharityDashboard />} />

                <Route
                  path="requests"
                  element={<CharityRequestsPage />}
                />

                <Route
                  path="profile"
                  element={<ProfilePage />}
                />
              </Route>
            </Route>

            {/* ================= VOLUNTEER WORKSPACE ================= */}

            <Route element={<ProtectedRoute allowedRoles={['volunteer']} />}>
              <Route
                path="/dashboard/volunteer"
                element={<DashboardLayout />}
              >
                <Route index element={<VolunteerDashboard />} />

                <Route
                  path="deliveries"
                  element={<VolunteerDeliveriesPage />}
                />

                <Route
                  path="profile"
                  element={<ProfilePage />}
                />
              </Route>
            </Route>

            {/* ================= COMMUNITY WORKSPACE ================= */}

            <Route
              element={
                <ProtectedRoute allowedRoles={['community_member']} />
              }
            >
              <Route
                path="/dashboard/community"
                element={<DashboardLayout />}
              >
                <Route index element={<CommunityDashboard />} />

                <Route
                  path="profile"
                  element={<ProfilePage />}
                />
              </Route>
            </Route>

            {/* ================= ADMIN WORKSPACE ================= */}

            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route
                path="/dashboard/admin"
                element={<DashboardLayout />}
              >
                <Route index element={<AdminDashboard />} />

                <Route
                  path="users"
                  element={<AdminDashboard />}
                />

                <Route
                  path="approvals"
                  element={<AdminDashboard />}
                />

                <Route
                  path="donations"
                  element={<AdminDashboard />}
                />

                <Route
                  path="requests"
                  element={<AdminDashboard />}
                />

                <Route
                  path="deliveries"
                  element={<AdminDashboard />}
                />

                <Route
                  path="reports"
                  element={<AdminDashboard />}
                />

                <Route
                  path="notifications"
                  element={<AdminDashboard />}
                />

                <Route
                  path="profile"
                  element={<ProfilePage />}
                />
              </Route>
            </Route>

            {/* ================= 404 PAGE ================= */}

            <Route path="*" element={<NotFoundPage />} />

          </Routes>

        </div>
      </div>

      {!isWorkspace && <Footer />}

    </div>
  )
}

export default App
