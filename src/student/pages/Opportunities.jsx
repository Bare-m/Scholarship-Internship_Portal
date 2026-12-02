import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStudentDemo } from "../context/useStudentDemo";
import "../styles/opportunities.css";

function Opportunities() {
  const {
    opportunities,
    bookmarks,
    applications,
    addBookmark,
    removeBookmark,
    startApplication,
  } = useStudentDemo();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");

  function toggleBookmark(opportunity) {
    if (bookmarks.some((bookmark) => bookmark.id === opportunity.id)) {
      removeBookmark(opportunity.id);
      setMessage(`${opportunity.title} removed from bookmarks.`);
      return;
    }

    const result = addBookmark(opportunity.id);
    setMessage(result.message);
  }

  function applyForOpportunity(opportunity) {
    const result = startApplication(opportunity.id);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }

    navigate(`/student/applications/${result.application.id}/edit`);
  }

  return (
    <section className="student-page opportunities-page">
      <div className="student-page-heading">
        <div>
          <span className="eyebrow">FIND YOUR NEXT STEP</span>
          <h1>Opportunities</h1>
          <p>Save opportunities or start an application when you are ready.</p>
        </div>
        <span className="student-demo-tag">Demo mode</span>
      </div>

      <p aria-live="polite" className="opportunity-action-message">{message}</p>

      <div className="student-opportunity-list">
        {opportunities.map((opportunity) => {
          const bookmarked = bookmarks.some(
            (bookmark) => bookmark.id === opportunity.id,
          );
          const application = applications.find(
            (item) => item.opportunityId === opportunity.id,
          );
          const canApply = !opportunity.archived && !application;

          return (
            <article
              className={`student-opportunity-card${opportunity.archived ? " is-archived" : ""}`}
              key={opportunity.id}
            >
              <div className="student-opportunity-body">
                <span className="bookmark-type">{opportunity.type}</span>
                {opportunity.archived && (
                  <span className="archived-label">Archived</span>
                )}
                <h2>{opportunity.title}</h2>
                <p className="bookmark-organization">{opportunity.organization}</p>
                <p className="bookmark-description">{opportunity.description}</p>
                <p className="bookmark-deadline">
                  <span>Deadline</span> {opportunity.deadline}
                </p>
              </div>
              <div className="student-opportunity-actions">
                <button
                  className="opportunity-secondary-button"
                  disabled={opportunity.archived && !bookmarked}
                  onClick={() => toggleBookmark(opportunity)}
                  type="button"
                >
                  {bookmarked ? "Remove bookmark" : "Bookmark"}
                </button>
                {application?.status === "draft" ? (
                  <button
                    className="student-primary-button"
                    onClick={() =>
                      navigate(`/student/applications/${application.id}/edit`)
                    }
                    type="button"
                  >
                    Continue application
                  </button>
                ) : application ? (
                  <button className="opportunity-secondary-button" disabled type="button">
                    Already applied
                  </button>
                ) : (
                  <button
                    className="student-primary-button"
                    disabled={!canApply}
                    onClick={() => applyForOpportunity(opportunity)}
                    type="button"
                  >
                    Apply
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
      <p className="opportunities-demo-note">
        These examples are isolated UI demo data; changes are not sent to a server.
      </p>
    </section>
  );
}

export default Opportunities;
