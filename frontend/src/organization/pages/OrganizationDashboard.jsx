import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ContentCard from "../../components/ContentCard";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import organizationService from "../services/organizationService";
import OrganizationPageNav from "../components/OrganizationPageNav";
import "../styles/organization.css";

const statCards = [
  ["totalOpportunities", "Total opportunities"],
  ["publishedOpportunities", "Published"],
  ["draftOpportunities", "Drafts"],
  ["closedOrExpiredOpportunities", "Closed or expired"],
  ["totalApplications", "Applications received"],
];

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString() : "Not provided";
}

function OrganizationDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    organizationService
      .getDashboard()
      .then((result) => {
        if (active) setDashboard(result);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load your organization dashboard.",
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

  return (
    <main className="guest-container guest-section organization-page">
      <header className="guest-page-heading">
        <p className="guest-eyebrow">ORGANIZATION WORKSPACE</p>
        <h1>Dashboard</h1>
        <p>Manage your opportunities and review applications from one place.</p>
      </header>
      <OrganizationPageNav />

      {isLoading ? (
        <LoadingState message="Loading organization dashboard..." />
      ) : error ? (
        <ErrorState title="Dashboard unavailable" message={error} />
      ) : (
        <>
          <div className="organization-stat-grid">
            {statCards.map(([key, label]) => (
              <ContentCard
                className="organization-stat-card"
                key={key}
                title={label}
                titleLevel={3}
              >
                <p className="organization-stat-value">
                  {dashboard?.stats?.[key] ?? 0}
                </p>
              </ContentCard>
            ))}
          </div>
          <ContentCard
            actions={
              <Link
                className="guest-button guest-button--secondary"
                to="/organization/applications"
              >
                View applications
              </Link>
            }
            className="organization-panel"
            title="Recent applications"
          >
            {dashboard?.recentApplications?.length ? (
              <div className="organization-list">
                {dashboard.recentApplications.map((application) => (
                  <article className="organization-list-row" key={application.id}>
                    <div>
                      <h3>{application.user?.fullName || "Applicant"}</h3>
                      <p>
                        {application.opportunity?.title || "Opportunity"} ·{" "}
                        {application.opportunity?.type || "Opportunity"}
                      </p>
                      <span>
                        Submitted {formatDate(application.submittedAt)}
                      </span>
                    </div>
                    <div className="organization-row-actions">
                      <span className={`organization-status organization-status--${application.status}`}>
                        {application.status?.replaceAll("_", " ")}
                      </span>
                      <Link
                        className="guest-button guest-button--secondary"
                        to={`/organization/applications/${application.id}`}
                      >
                        Review
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState title="No applications yet">
                Applications for your opportunities will appear here.
              </EmptyState>
            )}
          </ContentCard>
        </>
      )}
    </main>
  );
}

export default OrganizationDashboard;
