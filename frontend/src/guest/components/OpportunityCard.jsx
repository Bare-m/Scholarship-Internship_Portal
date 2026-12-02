import { Link } from "react-router-dom";

function OpportunityCard({ opportunity }) {
  return (
    <article className="guest-opportunity-card">
      <div className="guest-card-topline">
        <span className="guest-type-label">
          {opportunity.opportunityType}
        </span>
        <span className="guest-status-label">{opportunity.status}</span>
      </div>
      <h3>{opportunity.title}</h3>
      <p className="guest-card-organization">{opportunity.organization}</p>
      <p className="guest-card-description">{opportunity.description}</p>
      <p className="guest-card-deadline">
        Deadline:{" "}
        {new Date(`${opportunity.deadline}T00:00:00`).toLocaleDateString()}
      </p>
      <Link
        className="guest-button guest-button--secondary"
        to={`/opportunities/${opportunity.id}`}
      >
        View details
      </Link>
    </article>
  );
}

export default OpportunityCard;
