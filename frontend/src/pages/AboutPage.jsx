import { ArrowUpRight, HandHeart, Leaf, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import '../styles/pages/MarketingPages.css'

const participants = [
  { icon: Leaf, title: 'Food donors', copy: 'Businesses and food providers with suitable surplus to share.' },
  { icon: HandHeart, title: 'Charities', copy: 'Organizations that coordinate food support for their communities.' },
  { icon: UsersRound, title: 'Volunteers', copy: 'People who can help make collection and delivery possible.' },
  { icon: SproutIcon, title: 'Community members', copy: 'People who want to be part of a more connected local network.' },
]

function SproutIcon(props) {
  return <Leaf {...props} />
}

const AboutPage = () => (
  <main className="marketing-page content-page about-page">
    <section className="content-hero">
      <div className="ns-container content-hero-grid">
        <div>
          <span className="ns-eyebrow">The thinking behind NutriShare</span>
          <h1 className="ns-display">Food is valuable.<br /><em>So is the chance to share it.</em></h1>
        </div>
        <p>
          NutriShare is a food surplus redistribution platform designed to
          connect food donors with charities and communities that can make use
          of suitable surplus food.
        </p>
      </div>
      <div className="ns-container about-image-wrap">
        <img
          src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1600&q=85"
          alt="Fresh ingredients prepared together on a table"
          loading="lazy"
        />
        <div className="about-image-note"><span>Our point of view</span><strong>Make sharing easier to organize.</strong></div>
      </div>
    </section>

    <section className="about-belief-section">
      <div className="ns-container about-belief-grid">
        <div className="about-belief-heading">
          <span className="ns-eyebrow">Our purpose</span>
          <h2 className="ns-display">A better connection between <em>what is available</em> and what is needed.</h2>
        </div>
        <div className="about-belief-copy">
          <p>
            Food redistribution should be clear, coordinated and grounded in
            the people doing the work. NutriShare provides a shared platform
            where donors can list suitable food, charities can discover
            opportunities, and volunteers can support the process.
          </p>
          <div className="belief-values">
            <div><span>01</span><strong>Care in every handover</strong></div>
            <div><span>02</span><strong>Clear information and coordination</strong></div>
            <div><span>03</span><strong>Local people working together</strong></div>
          </div>
        </div>
      </div>
    </section>

    <section className="participants-section">
      <div className="ns-container">
        <div className="participants-heading">
          <span className="ns-eyebrow">A shared network</span>
          <h2 className="ns-display">Different roles.<br /><em>One common purpose.</em></h2>
        </div>
        <div className="participants-grid">
          {participants.map(({ icon: Icon, title, copy }, index) => (
            <article className="participant-card" key={title}>
              <span className="participant-index">0{index + 1}</span>
              <span className="participant-icon"><Icon size={22} /></span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>

    <section className="about-cta-section">
      <div className="ns-container about-cta-panel">
        <div><span className="ns-eyebrow">Be part of the network</span><h2 className="ns-display">Good things happen<br /><em>when we connect.</em></h2></div>
        <Link to="/register" className="ns-button">Join NutriShare <ArrowUpRight size={17} /></Link>
      </div>
    </section>
  </main>
)

export default AboutPage
