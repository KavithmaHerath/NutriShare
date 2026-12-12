import { ArrowDown, ArrowUpRight, HandHeart, Leaf, PackageCheck, Sprout } from 'lucide-react'
import { Link } from 'react-router-dom'
import '../styles/pages/MarketingPages.css'

const HomePage = () => {
  return (
    <main className="marketing-page home-page">
      <section className="home-hero">
        <div className="ns-container home-hero-grid">
          <div className="home-hero-copy">
            <span className="ns-eyebrow">A better way to share surplus</span>
            <h1 className="ns-display">
              Good food has a place <em>at every table.</em>
            </h1>
            <p className="home-hero-description">
              NutriShare brings food donors, charities and local communities
              together, making it easier for good surplus food to find a useful
              next destination.
            </p>
            <div className="home-hero-actions">
              <Link to="/register" className="ns-button">
                Become part of it <ArrowUpRight size={17} />
              </Link>
              <Link to="/how-it-works" className="home-text-link">
                See how it works <span><ArrowUpRight size={15} /></span>
              </Link>
            </div>
            <div className="home-trust-note">
              <span className="trust-note-icon"><Leaf size={16} /></span>
              <span>Built for thoughtful sharing and stronger local connections.</span>
            </div>
          </div>

          <div className="home-hero-art" aria-label="Fresh food arranged for sharing">
            <div className="hero-photo-frame">
              <img
                src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1200&q=85"
                alt="A table filled with fresh vegetables and nourishing food"
                fetchPriority="high"
              />
            </div>
            <div className="hero-photo-caption">
              <span className="caption-dot" />
              <span>Make more of what we already have.</span>
            </div>
            <div className="hero-floating-card">
              <span className="floating-card-icon"><HandHeart size={19} /></span>
              <span><strong>Shared with purpose</strong><small>Good food, better connected.</small></span>
            </div>
            <div className="hero-art-orbit" />
          </div>
        </div>
        <a href="#our-approach" className="hero-scroll-cue" aria-label="Scroll to learn more">
          <ArrowDown size={16} />
        </a>
      </section>

      <section className="home-intro-section" id="our-approach">
        <div className="ns-container">
          <div className="section-intro-row">
            <div>
              <span className="ns-eyebrow">Why NutriShare exists</span>
              <h2 className="ns-display">A practical connection.<br /><em>A meaningful difference.</em></h2>
            </div>
            <p>
              Surplus food and unmet needs can exist side by side. NutriShare
              helps close that gap with a shared place to list food, discover
              donations and coordinate the next step.
            </p>
          </div>

          <div className="purpose-grid">
            <article className="purpose-card purpose-card-featured">
              <span className="purpose-icon"><Sprout size={21} /></span>
              <span className="purpose-number">01 / USE WELL</span>
              <h3>Keep good food in use</h3>
              <p>Help suitable surplus food reach people and organizations that can make use of it.</p>
              <span className="purpose-card-line" />
            </article>
            <article className="purpose-card">
              <span className="purpose-icon"><HandHeart size={21} /></span>
              <span className="purpose-number">02 / CONNECT</span>
              <h3>Bring the right people together</h3>
              <p>Give donors and charities a clear way to find each other and coordinate requests.</p>
              <span className="purpose-card-line" />
            </article>
            <article className="purpose-card">
              <span className="purpose-icon"><PackageCheck size={21} /></span>
              <span className="purpose-number">03 / COORDINATE</span>
              <h3>Make the next step clearer</h3>
              <p>Keep donation information and handover details organized as the process moves forward.</p>
              <span className="purpose-card-line" />
            </article>
          </div>
        </div>
      </section>

      <section className="home-process-section">
        <div className="ns-container process-layout">
          <div className="process-heading">
            <span className="ns-eyebrow">A simple shared process</span>
            <h2 className="ns-display">From surplus<br />to <em>somewhere useful.</em></h2>
            <p>Each participant has a clear role. Together, those small steps make redistribution easier to manage.</p>
            <Link to="/how-it-works" className="home-text-link">
              Explore the process <span><ArrowUpRight size={15} /></span>
            </Link>
          </div>

          <div className="process-list">
            <article className="process-step">
              <span className="process-step-number">01</span>
              <div><h3>Donors share</h3><p>Approved food donors publish accurate details about suitable surplus food.</p></div>
              <span className="process-step-mark"><Leaf size={18} /></span>
            </article>
            <article className="process-step">
              <span className="process-step-number">02</span>
              <div><h3>Charities discover</h3><p>Organizations browse available listings and request what meets their needs.</p></div>
              <span className="process-step-mark"><HandHeart size={18} /></span>
            </article>
            <article className="process-step">
              <span className="process-step-number">03</span>
              <div><h3>People coordinate</h3><p>Donors review requests and the participating people arrange the handover.</p></div>
              <span className="process-step-mark"><PackageCheck size={18} /></span>
            </article>
          </div>
        </div>
      </section>

      <section className="home-closing-section">
        <div className="ns-container">
          <div className="closing-panel">
            <div className="closing-leaf"><Leaf size={23} /></div>
            <span className="ns-eyebrow">There is room for everyone</span>
            <h2 className="ns-display">A little more sharing.<br /><em>A little less waste.</em></h2>
            <p>Whether you donate food, support an organization or volunteer your time, there is a place for you in the network.</p>
            <Link to="/register" className="ns-button ns-button--light">Find your place <ArrowUpRight size={17} /></Link>
          </div>
        </div>
      </section>
    </main>
  )
}

export default HomePage
