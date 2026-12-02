import { Link } from "react-router-dom";
import EmptyState from "../../components/EmptyState";
import OpportunityCard from "../components/OpportunityCard";
import { mockOpportunities } from "../data/opportunities.mock";

function HomePage() {
  const featuredScholarships = mockOpportunities.filter(
    (opportunity) =>
      opportunity.featured && opportunity.opportunityType === "scholarship",
  );
  const featuredInternships = mockOpportunities.filter(
    (opportunity) =>
      opportunity.featured && opportunity.opportunityType === "internship",
  );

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

      <section className="guest-section guest-container" aria-labelledby="featured-scholarships">
        <div className="guest-section-heading">
          <div>
            <span className="guest-eyebrow">FEATURED</span>
            <h2 id="featured-scholarships">Scholarships</h2>
          </div>
          <Link className="guest-text-link" to="/opportunities?type=scholarship">
            Browse scholarships
          </Link>
        </div>
        {featuredScholarships.length ? (
          <div className="guest-opportunity-grid">
            {featuredScholarships.map((opportunity) => (
              <OpportunityCard
                key={opportunity.id}
                opportunity={opportunity}
              />
            ))}
          </div>
        ) : (
          <EmptyState title="No featured scholarships yet">
            Check back soon or browse all opportunities.
          </EmptyState>
        )}
      </section>

      <section className="guest-section guest-container" aria-labelledby="featured-internships">
        <div className="guest-section-heading">
          <div>
            <span className="guest-eyebrow">FEATURED</span>
            <h2 id="featured-internships">Internships</h2>
          </div>
          <Link className="guest-text-link" to="/opportunities?type=internship">
            Browse internships
          </Link>
        </div>
        {featuredInternships.length ? (
          <div className="guest-opportunity-grid">
            {featuredInternships.map((opportunity) => (
              <OpportunityCard
                key={opportunity.id}
                opportunity={opportunity}
              />
            ))}
          </div>
        ) : (
          <EmptyState title="No featured internships yet">
            Check back soon or browse all opportunities.
          </EmptyState>
        )}
      </section>

      <section className="guest-about-callout guest-container">
        <div>
          <span className="guest-eyebrow">ABOUT THE PORTAL</span>
          <h2>Explore support for your next step.</h2>
          <p>
            Discover opportunities gathered to help students pursue education
            and career goals.
          </p>
        </div>
        <Link className="guest-button guest-button--secondary" to="/about">
          About us
        </Link>
      </section>
    </main>
  );
}

export default HomePage;
