import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ContentCard from "../../components/ContentCard";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import organizationService from "../services/organizationService";
import OrganizationPageNav from "../components/OrganizationPageNav";
import "../styles/organization.css";

const statuses = [
  "all",
  "submitted",
  "under_review",
  "approved",
  "rejected",
  "withdrawn",
];

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString() : "Not provided";
}

function OrganizationApplications() {
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    organizationService
      .getApplications({ status, page })
      .then((response) => {
        if (active) setResult(response);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load applications.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [status, page]);

  return (
    <main className="guest-container guest-section organization-page">
      <header className="guest-page-heading">
        <p className="guest-eyebrow">APPLICATION MANAGEMENT</p>
        <h1>Applications</h1>
        <p>Review applications submitted to your organization’s opportunities.</p>
      </header>
      <OrganizationPageNav />
      <ContentCard className="organization-panel" title="Filter applications">
        <label className="organization-filter-single">
          Application status
          <select
            onChange={(event) => {
              setIsLoading(true);
              setError("");
              setPage(1);
              setStatus(event.target.value);
            }}
            value={status}
          >
            {statuses.map((value) => (
              <option key={value} value={value}>
                {value === "all" ? "All statuses" : value.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </label>
      </ContentCard>
      {error ? (
        <ErrorState title="Applications unavailable" message={error} />
      ) : isLoading ? (
        <LoadingState message="Loading applications..." />
      ) : result?.applications?.length ? (
        <ContentCard className="organization-panel" title="Submitted applications">
          <div className="organization-list">
            {result.applications.map((application) => (
              <article className="organization-list-row" key={application.id}>
                <div>
                  <h3>{application.user?.fullName || "Applicant"}</h3>
                  <p>
                    {application.opportunity?.title || "Opportunity"} ·{" "}
                    {application.opportunity?.type || "Opportunity"}
                  </p>
                  <span>Submitted {formatDate(application.submittedAt)}</span>
                </div>
                <div className="organization-row-actions">
                  <span className={`organization-status organization-status--${application.status}`}>
                    {application.status?.replaceAll("_", " ")}
                  </span>
                  <Link
                    className="guest-button guest-button--secondary"
                    to={`/organization/applications/${application.id}`}
                  >
                    Review application
                  </Link>
                </div>
              </article>
            ))}
          </div>
          {result.pagination.totalPages > 1 && (
            <nav aria-label="Application pages" className="organization-pagination">
              <button
                className="guest-button guest-button--secondary"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                type="button"
              >
                Previous
              </button>
              <span>
                Page {result.pagination.page} of {result.pagination.totalPages}
              </span>
              <button
                className="guest-button guest-button--secondary"
                disabled={page >= result.pagination.totalPages}
                onClick={() => setPage((current) => current + 1)}
                type="button"
              >
                Next
              </button>
            </nav>
          )}
        </ContentCard>
      ) : (
        <EmptyState title="No applications found">
          Applications matching this status will appear here.
        </EmptyState>
      )}
    </main>
  );
}

export default OrganizationApplications;
