import { Link } from "react-router-dom";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import OpportunityCard from "../../guest/components/OpportunityCard";
import useFavorites from "../../hooks/useFavorites";
import "../../guest/styles/guest.css";

function Favorites() {
  const { favorites, isLoading, error } = useFavorites();

  if (isLoading) {
    return (
      <main className="guest-container guest-section">
        <LoadingState message="Loading your favorites..." />
      </main>
    );
  }

  if (error) {
    return (
      <main className="guest-container guest-section">
        <ErrorState title="Unable to load favorites" message={error} />
      </main>
    );
  }

  return (
    <main className="guest-container guest-section">
      <div className="guest-page-heading">
        <p className="guest-eyebrow">YOUR SAVED OPPORTUNITIES</p>
        <h1>My Favorites</h1>
        <p>Keep scholarships and internships you care about close at hand.</p>
      </div>
      {favorites.length ? (
        <div className="guest-opportunity-grid" aria-label="Favorite opportunities">
          {favorites.map(({ opportunity }) => (
            <OpportunityCard key={opportunity.id} opportunity={opportunity} />
          ))}
        </div>
      ) : (
        <EmptyState title="No favorites yet">
          Save an opportunity to find it here later.{" "}
          <Link className="guest-text-link" to="/opportunities">
            Explore opportunities
          </Link>
        </EmptyState>
      )}
    </main>
  );
}

export default Favorites;
