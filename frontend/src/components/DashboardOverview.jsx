import { Link } from 'react-router-dom'

// Shared overview component used by the donor, charity, volunteer, and
// community dashboards. Existing non-linked action cards remain supported.
const DashboardOverview = ({
  title,
  description,
  stats = [],
  actions = [],
}) => {
  return (
    <section className="dashboard-overview">
      <div className="dashboard-welcome">
        <div>
          <p className="dashboard-section-label">OVERVIEW</p>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>

      <div className="dashboard-stats">
        {stats.map((stat) => (
          <article className="stat-card" key={stat.label}>
            <div className="stat-icon">{stat.icon}</div>
            <p className="stat-label">{stat.label}</p>
            <h3>{stat.value}</h3>
            <span>{stat.description}</span>
          </article>
        ))}
      </div>

      <section className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <p className="dashboard-section-label">QUICK ACCESS</p>
            <h3>Your Workspace</h3>
          </div>
        </div>

        <div className="dashboard-actions">
          {actions.map((action) => {
            const content = (
              <>
                <span className="action-icon">{action.icon}</span>
                <div>
                  <h4>{action.title}</h4>
                  <p>{action.description}</p>
                </div>
                {action.to && (
                  <span className="dashboard-action-arrow" aria-hidden="true">
                    →
                  </span>
                )}
              </>
            )

            // Actions with a destination become working links. Other
            // dashboards can continue passing their existing display-only
            // action objects without changing their behavior.
            return action.to ? (
              <Link
                className="dashboard-action dashboard-action-link"
                key={action.title}
                to={action.to}
              >
                {content}
              </Link>
            ) : (
              <article className="dashboard-action" key={action.title}>
                {content}
              </article>
            )
          })}
        </div>
      </section>
    </section>
  )
}

export default DashboardOverview
