import { useState } from "react";
import useAuth from "../../hooks/useAuth";
import useFavorites from "../../hooks/useFavorites";

function FavoriteToggle({ opportunity }) {
  const { user } = useAuth();
  const { favorites, addFavorite, removeFavorite } = useFavorites();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  if (user?.role !== "student") {
    return null;
  }

  const isFavorite = favorites.some(
    (favorite) => favorite.opportunityId === opportunity.id,
  );

  async function toggleFavorite() {
    setIsSaving(true);
    setError("");
    try {
      if (isFavorite) {
        await removeFavorite(opportunity.id);
      } else {
        await addFavorite(opportunity.id);
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to update your favorites. Please retry.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="favorite-action">
      <button
        aria-label={
          isFavorite
            ? `Remove ${opportunity.title} from favorites`
            : `Add ${opportunity.title} to favorites`
        }
        aria-pressed={isFavorite}
        className={`favorite-toggle${isFavorite ? " is-favorite" : ""}`}
        disabled={isSaving}
        onClick={toggleFavorite}
        type="button"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
        </svg>
        <span className="sr-only">
          {isFavorite ? "Remove from favorites" : "Add to favorites"}
        </span>
      </button>
      {error && <span className="favorite-action-error" role="alert">{error}</span>}
    </div>
  );
}

export default FavoriteToggle;
