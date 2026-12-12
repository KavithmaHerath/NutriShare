import { ArrowDown, ArrowUpRight, CheckCircle2, HandHeart, Leaf, PackageCheck, Search, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import '../styles/pages/MarketingPages.css'

const steps = [
  {
    number: '01',
    icon: Leaf,
    label: 'For donors',
    title: 'Share suitable surplus food',
    description: 'Approved donors create a listing with the food description, quantity, expiry date and collection location.',
  },
  {
    number: '02',
    icon: Search,
    label: 'For charities',
    title: 'Find what your organization needs',
    description: 'Charities browse available donations and review the details before submitting a request.',
  },
  {
    number: '03',
    icon: CheckCircle2,
    label: 'For donors and charities',
    title: 'Confirm the request',
    description: 'The donor reviews incoming requests and approves or declines them so both sides know what has been agreed.',
  },
  {
    number: '04',
    icon: Truck,
    label: 'For volunteers',
    title: 'Coordinate the handover',
    description: 'When delivery support is arranged, volunteers can help move the donation from collection to destination.',
  },
  {
    number: '05',
    icon: HandHeart,
    label: 'For everyone involved',
    title: 'Complete the food-sharing journey',
    description: 'The participating people keep the handover organized and make sure the donation reaches its intended destination.',
  },
]

const HowItWorksPage = () => (
  <main className="marketing-page content-page how-page">
    <section className="how-hero">
      <div className="ns-container how-hero-inner">
        <span className="ns-eyebrow">A clear process, shared by everyone</span>
        <h1 className="ns-display">Good food moves<br /><em>when people connect.</em></h1>
        <p>NutriShare brings each part of food redistribution into one coordinated journey, from the first listing to the final handover.</p>
        <a href="#the-process" className="how-down-link">Follow the steps <ArrowDown size={16} /></a>
      </div>
      <div className="how-hero-decoration" aria-hidden="true"><Leaf /><span /><span /></div>
    </section>

    <section className="how-steps-section" id="the-process">
      <div className="ns-container how-steps-layout">
        <div className="how-steps-intro">
          <span className="ns-eyebrow">The NutriShare journey</span>
          <h2 className="ns-display">Five steps.<br /><em>One shared effort.</em></h2>
          <p>Every role contributes to a practical, transparent process. Here is how the pieces fit together.</p>
        </div>
        <div className="how-step-list">
          {steps.map(({ number, icon: Icon, label, title, description }) => (
            <article className="how-step-card" key={number}>
              <div className="how-step-marker"><span>{number}</span><i /></div>
              <div className="how-step-content">
                <div className="how-step-meta"><span className="how-step-icon"><Icon size={17} /></span>{label}</div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>

    <section className="how-principle-section">
      <div className="ns-container how-principle-panel">
        <div className="principle-icon"><PackageCheck size={24} /></div>
        <div><span className="ns-eyebrow">The principle</span><h2 className="ns-display">Clear details make <em>better handovers.</em></h2><p>Accurate food information, expiry dates and agreed collection arrangements help everyone coordinate responsibly.</p></div>
        <Link to="/register" className="ns-button">Get involved <ArrowUpRight size={17} /></Link>
      </div>
    </section>
  </main>
)

export default HowItWorksPage
