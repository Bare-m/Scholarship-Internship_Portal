import { Link } from "react-router-dom";
import { useStudentDemo } from "../context/useStudentDemo";
import "../styles/bookmarks.css";

function Bookmarks() {
  const { bookmarks, removeBookmark } = useStudentDemo();

  return (
    <section className="student-page bookmarks-page">
      <div className="student-page-heading">
        <div>
          <span className="eyebrow">YOUR SAVED OPPORTUNITIES</span>
          <h1>Bookmarks</h1>
          <p>Keep promising scholarships and internships close at hand.</p>
        </div>
        <span className="student-demo-tag">Demo mode</span>
      </div>

      {bookmarks.length > 0 ? (
        <div aria-label="Bookmarked opportunities" className="bookmark-list">
          {bookmarks.map((bookmark) => (
            <article className="bookmark-card" key={bookmark.id}>
              <div className="bookmark-card-content">
                <span className="bookmark-type">{bookmark.type}</span>
                <h2>{bookmark.title}</h2>
                <p className="bookmark-organization">{bookmark.organization}</p>
                <p className="bookmark-description">{bookmark.description}</p>
                <p className="bookmark-deadline">
                  <span>Deadline</span> {bookmark.deadline}
                </p>
              </div>
              <button
                aria-label={`Remove ${bookmark.title} from bookmarks`}
                className="bookmark-remove-button"
                onClick={() => removeBookmark(bookmark.id)}
                type="button"
              >
                Remove
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="bookmark-empty-state">
          <span aria-hidden="true" className="bookmark-empty-icon">☆</span>
          <h2>No bookmarks yet</h2>
          <p>Save an opportunity to find it here later.</p>
          <Link className="student-primary-button" to="/">
            Explore opportunities
          </Link>
        </div>
      )}
      <p aria-live="polite" className="bookmark-demo-note">
        Changes are kept in this demo session only.
      </p>
    </section>
  );
}

export default Bookmarks;
