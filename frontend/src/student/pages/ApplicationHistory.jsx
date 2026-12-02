import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import ContentCard from "../../components/ContentCard";
import accountService from "../../services/accountService";
import ApplicationStatusBadge from "../components/ApplicationStatusBadge";
import "../styles/applications.css";
import "../../guest/styles/guest.css";

function formatDate(value) {
  if (!value) return "Not submitted";
  return new Date(value).toLocaleDateString();
}

function ApplicationHistory() {
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    accountService
      .getApplications()
      .then((result) => {
        if (active) setApplications(result);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load your application history.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (isLoading) {
    return (
      <main className="guest-container guest-section">
        <LoadingState message="Loading application history..." />
      </main>
    );
  }

  if (error) {
    return (
      <main className="guest-container guest-section">
        <ErrorState title="Unable to load application history" message={error} />
      </main>
    );
  }

  return (
    <main className="guest-container guest-section application-page">
      <div className="guest-page-heading">
        <p className="guest-eyebrow">YOUR SUBMISSIONS</p>
        <h1>Application History</h1>
        <p>Review your applications and their current status.</p>
      </div>
      {applications.length ? (
        <div className="application-history-list">
          {applications.map((application) => (
            <ContentCard
              actions={<ApplicationStatusBadge status={application.status} />}
              className="application-history-card"
              key={application.id}
              title={application.opportunity?.title || "Opportunity unavailable"}
              titleLevel={2}
            >
              <div className="application-history-content">
                <p>{application.opportunity?.type || "Opportunity"} · {application.opportunity?.organization || "Details unavailable"}</p>
                <span>Submitted: {formatDate(application.submittedAt)}</span>
              </div>
              <Link
                className="guest-button guest-button--secondary"
                to={`/applications/${application.id}`}
              >
                View details
              </Link>
            </ContentCard>
          ))}
        </div>
      ) : (
        <EmptyState title="No applications yet">
          Your submitted applications will appear here.{" "}
          <Link className="guest-text-link" to="/opportunities">
            Browse opportunities
          </Link>
        </EmptyState>
      )}
    </main>
  );
}

export default ApplicationHistory;
