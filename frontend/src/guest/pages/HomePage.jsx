import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import ContentCard from "../../components/ContentCard";
import OpportunityCard from "../components/OpportunityCard";
import guestService from "../services/guestService";

function FeaturedSection({
  id,
  title,
  type,
  opportunities,
  isLoading,
  error,
  onRetry,
}) {
  return (
    <section className="guest-section guest-container" aria-labelledby={id}>
      <div className="guest-section-heading">
        <div>
          <span className="guest-eyebrow">FEATURED</span>
          <h2 id={id}>{title}</h2>
        </div>
        <Link className="guest-text-link" to={`/opportunities?type=${type}`}>
          Browse {title.toLowerCase()}
        </Link>
      </div>
      {isLoading ? (
        <LoadingState message={`Loading featured ${title.toLowerCase()}...`} />
      ) : error ? (
        <div>
          <ErrorState
            title={`Unable to load featured ${title.toLowerCase()}`}
            message={error}
          />
          <button
            className="guest-button guest-button--secondary"
            type="button"
            onClick={onRetry}
          >
            Try again
          </button>
        </div>
      ) : opportunities.length ? (
        <div className="guest-opportunity-grid">
          {opportunities.map((opportunity) => (
            <OpportunityCard key={opportunity.id} opportunity={opportunity} />
          ))}
        </div>
      ) : (
        <EmptyState title={`No featured ${title.toLowerCase()} yet`}>
          Check back soon or browse all opportunities.
        </EmptyState>
      )}
    </section>
  );
}

function HomePage() {
  const [featured, setFeatured] = useState({
    scholarships: [],
    internships: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;
    guestService
      .getFeatured()
      .then((opportunities) => {
        if (isMounted) {
          setFeatured(opportunities);
        }
      })
      .catch((requestError) => {
        if (isMounted) {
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
  }, [retryCount]);

  function retryFeatured() {
    setError("");
    setIsLoading(true);
    setRetryCount((count) => count + 1);
  }

  return (
    <main className="guest-page">
      <section className="guest-hero">
        <div className="guest-container guest-hero-content">
          <span className="guest-eyebrow">SCHOLARSHIPS & INTERNSHIPS</span>
          <h1>Find an opportunity to move your future forward.</h1>
          <p>
            Explore scholarships and internships to support your education and
            career journey.
          </p>
          <Link className="guest-button guest-button--primary" to="/opportunities">
            Browse opportunities
          </Link>
        </div>
      </section>

      <FeaturedSection
        id="featured-scholarships"
        title="Scholarships"
        type="scholarship"
        opportunities={featured.scholarships}
        isLoading={isLoading}
        error={error}
        onRetry={retryFeatured}
      />
      <FeaturedSection
        id="featured-internships"
        title="Internships"
        type="internship"
        opportunities={featured.internships}
        isLoading={isLoading}
        error={error}
        onRetry={retryFeatured}
      />

      <section className="guest-container">
        <ContentCard
          className="guest-about-callout"
          title="About the portal"
          titleLevel={2}
        >
          <p>
            Find scholarships and internships, review requirements and
            deadlines, and explore opportunities gathered to support your
            education and career goals. Create an account to save favorites,
            apply, and keep track of your application history.
          </p>
          <Link className="guest-button guest-button--secondary" to="/about">
            About us
          </Link>
        </ContentCard>
      </section>
    </main>
  );
}

export default HomePage;
