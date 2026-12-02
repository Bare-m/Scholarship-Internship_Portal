import { Link } from "react-router-dom";
import ContentCard from "../../components/ContentCard";
import FavoriteToggle from "./FavoriteToggle";

const deadlineFormatter = new Intl.DateTimeFormat("en-KH", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Phnom_Penh",
});

function OpportunityCard({ opportunity, variant = "default" }) {
  const deadline = new Date(opportunity.deadline);
  const opportunityType = opportunity.type || opportunity.opportunityType;
  const isProfileVariant = variant === "profile";

  const cardBody = (
    <>
      <div className="guest-card-topline">
        <span className="guest-type-label">{opportunityType}</span>
        <div className="guest-card-actions">
          <span className="guest-status-label">{opportunity.status}</span>
          {isProfileVariant && <FavoriteToggle opportunity={opportunity} />}
        </div>
      </div>
      {isProfileVariant && <h3>{opportunity.title}</h3>}
      <p className="guest-card-organization">{opportunity.organization}</p>
      <p className="guest-card-description">{opportunity.description}</p>
      <p className="guest-card-deadline">
        Deadline:{" "}
        {deadlineFormatter.format(deadline)}
      </p>
      <Link
        className="guest-button guest-button--secondary"
        to={`/opportunities/${opportunity.id}`}
      >
        View details
      </Link>
    </>
  );

  if (isProfileVariant) {
    return <article className="guest-opportunity-card guest-opportunity-card--profile">{cardBody}</article>;
  }

  return (
    <ContentCard
      actions={<FavoriteToggle opportunity={opportunity} />}
      className="guest-opportunity-card"
      title={opportunity.title}
      titleLevel={3}
    >
      {cardBody}
    </ContentCard>
  );
}

export default OpportunityCard;
