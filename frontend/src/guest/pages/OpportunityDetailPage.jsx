import { Link, useParams } from "react-router-dom";
import EmptyState from "../../components/EmptyState";
import { mockOpportunities } from "../data/opportunities.mock";

function OpportunityDetailPage() {
  const { id } = useParams();
  const opportunity = mockOpportunities.find(
    (item) => String(item.id) === id,
  );

  if (!opportunity) {
    return (
      <main className="guest-container guest-section">
        <EmptyState title="Opportunity not found">
          This opportunity is not in the current display data.
        </EmptyState>
        <Link className="guest-text-link" to="/opportunities">
          Return to all opportunities
        </Link>
      </main>
    );
  }

  return (
    <main className="guest-container guest-section guest-detail">
      <Link className="guest-text-link" to="/opportunities">
        ← All opportunities
      </Link>
      <article className="guest-detail-card">
        <span className="guest-type-label">
          {opportunity.opportunityType}
        </span>
        <h1>{opportunity.title}</h1>
        <p className="guest-detail-organization">
          {opportunity.organization}
        </p>
        <p className="guest-detail-description">{opportunity.description}</p>

        <dl className="guest-detail-meta">
          <div>
            <dt>Status</dt>
            <dd>{opportunity.status}</dd>
          </div>
          <div>
            <dt>Deadline</dt>
            <dd>
              {new Date(`${opportunity.deadline}T00:00:00`).toLocaleDateString()}
            </dd>
          </div>
        </dl>

        <section>
          <h2>Eligibility</h2>
          <p>{opportunity.eligibility}</p>
        </section>
        <section>
          <h2>Requirements</h2>
          <p>{opportunity.requirements}</p>
        </section>
        <section>
          <h2>Benefits</h2>
          <p>{opportunity.benefits}</p>
        </section>
      </article>
    </main>
  );
}

export default OpportunityDetailPage;
