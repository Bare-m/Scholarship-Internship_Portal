import { useEffect, useState } from "react";
import ContentCard from "../../components/ContentCard";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import adminService from "../../services/adminService";
import "../styles/admin.css";

const statusNames = [
  ["submitted", "Submitted"],
  ["under_review", "Under review"],
  ["approved", "Approved"],
  ["rejected", "Rejected"],
  ["withdrawn", "Withdrawn"],
];

function AdminApplicationsOverview() {
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    adminService
      .getApplicationsOverview()
      .then((result) => {
        if (active) setOverview(result);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load application aggregates.",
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
    <main className="admin-page">
      <header className="admin-page-heading">
        <p className="guest-eyebrow">PLATFORM-WIDE AGGREGATES</p>
        <h1>Applications Overview</h1>
        <p>
          Review application totals by status. Organizations retain responsibility
          for applicant-level review and decisions.
        </p>
      </header>
      {isLoading ? (
        <LoadingState message="Loading application statistics..." />
      ) : error ? (
        <ErrorState title="Application overview unavailable" message={error} />
      ) : (
        <>
          <ContentCard className="admin-panel" title="All applications">
            <p className="admin-total-number">{overview?.total ?? 0}</p>
            <p className="admin-form-note">
              Applicant records and submitted statements are not exposed in this overview.
            </p>
          </ContentCard>
          <div className="admin-stat-grid admin-stat-grid--compact">
            {statusNames.map(([key, title]) => (
              <ContentCard
                className="admin-stat-card"
                key={key}
                title={title}
                titleLevel={3}
              >
                <p className="admin-stat-value">
                  {overview?.byStatus?.[key] ?? 0}
                </p>
              </ContentCard>
            ))}
          </div>
        </>
      )}
    </main>
  );
}

export default AdminApplicationsOverview;
