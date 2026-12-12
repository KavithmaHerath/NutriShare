
import { ArrowUpRight, Leaf } from 'lucide-react'
import { Link } from 'react-router-dom'
import '../styles/components/Footer.css'

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="ns-container">

        <div className="footer-main">

          {/* Brand */}
          <div className="footer-brand-column">
            <Link to="/" className="site-brand footer-brand">
              <span className="site-brand-mark">
                <Leaf size={20} strokeWidth={2} />
              </span>

              <span className="site-brand-word">
                Nutri<span>Share</span>
              </span>
            </Link>

            <p className="footer-description">
              Connecting food donors with organisations and communities
              that can put surplus food to good use.
            </p>

            <div className="footer-purpose">
              <span className="footer-purpose-line" />
              <span>Reducing food waste. Supporting communities.</span>
            </div>
          </div>

          {/* Navigation */}
          <div className="footer-navigation">

            <div className="footer-link-group">
              <h3>Platform</h3>

              <Link to="/about">About Us</Link>
              <Link to="/how-it-works">How It Works</Link>
              <Link to="/discover-food">Explore Donations</Link>
            </div>

            <div className="footer-link-group">
              <h3>Account</h3>

              <Link to="/register">
                Create an Account
                <ArrowUpRight size={14} />
              </Link>

              <Link to="/login">Sign In</Link>
            </div>

          </div>
        </div>

        {/* Bottom bar */}
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} NutriShare. All rights reserved.
          </span>

          <span className="footer-bottom-message">
            Food deserves to be shared.
            <Leaf size={13} />
          </span>
        </div>

      </div>
    </footer>
  )
}

export default Footer
