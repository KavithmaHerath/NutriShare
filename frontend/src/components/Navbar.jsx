import { useState } from 'react'
import { ArrowUpRight, Leaf, Menu, X, LayoutDashboard, LogOut } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getDashboardPath } from '../utils/dashboardPaths'
import '../styles/components/Navbar.css'

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  const closeMenu = () => setMenuOpen(false)

  const handleLogout = async () => {
    setLogoutError('')
    try {
      await logout()
      closeMenu()
      navigate('/', { replace: true })
    } catch {
      setLogoutError('We could not sign you out. Please try again.')
    }
  }

  const navClass = ({ isActive }) => `site-nav-link${isActive ? ' is-active' : ''}`

  return (
    <header className="site-header">
      <div className="ns-container site-header-inner">
        <Link to="/" className="site-brand" aria-label="NutriShare home" onClick={closeMenu}>
          <span className="site-brand-mark"><Leaf size={20} strokeWidth={2.1} /></span>
          <span className="site-brand-word">Nutri<span>Share</span></span>
        </Link>

        <button
          type="button"
          className="mobile-menu-toggle"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>

        <nav className={`site-navigation${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
          <div className="site-navigation-links">
            <NavLink to="/" end className={navClass} onClick={closeMenu}>Home</NavLink>
            <NavLink to="/about" className={navClass} onClick={closeMenu}>About Us</NavLink>
            <NavLink to="/how-it-works" className={navClass} onClick={closeMenu}>How It Works</NavLink>
            <NavLink to="/discover-food" className={navClass} onClick={closeMenu}>Explore Donations</NavLink>
          </div>

          <div className="site-navigation-actions">
            {user ? (
              <>
                <Link to={getDashboardPath(user.role)} className="nav-dashboard-link" onClick={closeMenu}>
                  <LayoutDashboard size={16} /> Workspace
                </Link>
                <button type="button" className="nav-signout" onClick={handleLogout}>
                  <LogOut size={15} /> Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-login-link" onClick={closeMenu}>Sign in</Link>
                <Link to="/register" className="ns-button nav-join-link" onClick={closeMenu}>
                  Create an Account <ArrowUpRight size={16} />
                </Link>
              </>
            )}
          </div>
          {logoutError && <p className="nav-error" role="alert">{logoutError}</p>}
        </nav>
      </div>
    </header>
  )
}

export default Navbar
