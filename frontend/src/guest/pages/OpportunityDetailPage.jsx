import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import ContentCard from "../../components/ContentCard";
import useAuth from "../../hooks/useAuth";
import FavoriteToggle from "../components/FavoriteToggle";
import guestService from "../services/guestService";

const deadlineFormatter = new Intl.DateTimeFormat("en-KH", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Phnom_Penh",
});

function OpportunityDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [opportunity, setOpportunity] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isNotFound, setIsNotFound] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;
    guestService
      .getOpportunity(id)
      .then((result) => {
        if (isMounted) {
          setOpportunity(result);
        }
      })
      .catch((requestError) => {
        if (!isMounted) {
          return;
        }

        if (requestError.response?.status === 404) {
          setIsNotFound(true);
        } else {
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Please try again.",
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [id, retryCount]);

  function retryOpportunity() {
    setError("");
    setIsLoading(true);
    setRetryCount((count) => count + 1);
  }

  if (isLoading) {
    return (
      <main className="guest-container guest-section">
        <LoadingState message="Loading opportunity details..." />
      </main>
    );
  }

  if (isNotFound) {
    return (
      <main className="guest-container guest-section">
        <EmptyState title="Opportunity not found">
          This opportunity is unavailable or no longer accepting applications.
        </EmptyState>
        <Link className="guest-text-link" to="/opportunities">
          Return to all opportunities
        </Link>
      </main>
    );
  }

  if (error || !opportunity) {
    return (
      <main className="guest-container guest-section">
        <ErrorState
          title="Unable to load opportunity"
          message={error || "Please try again."}
        />
        <button
          className="guest-button guest-button--secondary"
          type="button"
          onClick={retryOpportunity}
        >
          Try again
        </button>
      </main>
    );
  }

  return (
    <main className="guest-container guest-section guest-detail">
      <Link className="guest-text-link" to="/opportunities">
        ← All opportunities
      </Link>
      <ContentCard
        actions={<FavoriteToggle opportunity={opportunity} />}
        className="guest-detail-card"
        title={opportunity.title}
        titleLevel={1}
      >
        <div className="guest-detail-topline">
          <span className="guest-type-label">{opportunity.type}</span>
          <span className="guest-status-label">{opportunity.status}</span>
        </div>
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
              {deadlineFormatter.format(new Date(opportunity.deadline))}
            </dd>
          </div>
        </dl>

        <section>
          <h2>Eligibility</h2>
          <p>{opportunity.eligibility}</p>
        </section>
        <section>
          <h2>Requirements</h2>
          {opportunity.requirements.length ? (
            <ul>
              {opportunity.requirements.map((requirement) => (
                <li key={requirement}>{requirement}</li>
              ))}
            </ul>
          ) : (
            <p>No specific requirements listed.</p>
          )}
        </section>
        <section>
          <h2>Benefits</h2>
          {opportunity.benefits.length ? (
            <ul>
              {opportunity.benefits.map((benefit) => (
                <li key={benefit}>{benefit}</li>
              ))}
            </ul>
          ) : (
            <p>No benefits listed.</p>
          )}
        </section>
        <section className="guest-apply-section">
          <h2>Ready to apply?</h2>
          {user?.role === "student" ? (
            <Link
              className="guest-button guest-button--primary"
              to={`/opportunities/${opportunity.id}/apply`}
            >
              Apply now
            </Link>
          ) : user ? null : (
            <Link
              className="guest-button guest-button--primary"
              state={{
                from: {
                  pathname: `/opportunities/${opportunity.id}/apply`,
                },
              }}
              to="/login"
            >
              Log in to apply
            </Link>
          )}
          {user && user.role !== "student" && (
            <p className="guest-apply-note">
              Applications can only be submitted by student accounts.
            </p>
          )}
        </section>
      </ContentCard>
    </main>
  );
}

export default OpportunityDetailPage;
