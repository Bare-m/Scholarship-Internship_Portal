import { Link } from "react-router-dom";
import ApplicationStatusBadge from "../components/ApplicationStatusBadge";
import { useStudentDemo } from "../context/useStudentDemo";
import "../styles/applications.css";

function formatDate(value) {
  if (!value) return "Not submitted";
  return new Date(value).toLocaleDateString();
}

function ApplicationHistory() {
  const { applications, opportunities } = useStudentDemo();
  const sortedApplications = [...applications].sort((first, second) => {
    const firstDate = first.submittedAt || first.createdAt;
    const secondDate = second.submittedAt || second.createdAt;
    return new Date(secondDate) - new Date(firstDate);
  });

  return (
    <section className="student-page application-page">
      <div className="student-page-heading">
        <div>
          <span className="eyebrow">YOUR SUBMISSIONS</span>
          <h1>Application history</h1>
          <p>Review your application records and current statuses.</p>
        </div>
        <span className="student-demo-tag">Demo mode</span>
      </div>

      {sortedApplications.length > 0 ? (
        <div className="application-history-list">
          {sortedApplications.map((application) => {
            const opportunity = opportunities.find(
              (item) => item.id === application.opportunityId,
            );
            const destination =
              application.status === "draft"
                ? `/student/applications/${application.id}/edit`
                : `/student/applications/${application.id}`;

            return (
              <article className="application-history-card" key={application.id}>
                <div className="application-history-content">
                  <div className="application-history-heading">
                    <h2>{opportunity?.title || "Opportunity unavailable"}</h2>
                    <ApplicationStatusBadge status={application.status} />
                  </div>
                  <p>{opportunity?.organization || "Details unavailable"}</p>
                  <span>
                    {application.status === "draft" ? "Started" : "Submitted"}:{" "}
                    {formatDate(application.submittedAt || application.createdAt)}
                  </span>
                </div>
                <Link className="opportunity-secondary-button" to={destination}>
                  {application.status === "draft" ? "Continue draft" : "View details"}
                </Link>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="application-empty-documents">
          <h2>No applications yet</h2>
          <p>Your submitted applications will appear here.</p>
          <Link className="student-primary-button" to="/student/opportunities">
            Browse opportunities
          </Link>
        </div>
      )}
      <p className="application-demo-note">
        Example statuses are mock data and are not updated by this demo.
      </p>
    </section>
  );
}

export default ApplicationHistory;
