import { useEffect, useState } from "react";
import ContentCard from "../../components/ContentCard";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import adminService from "../../services/adminService";
import "../styles/admin.css";

const statCards = [
  ["totalStudents", "Students"],
  ["totalOrganizations", "Organizations"],
  ["totalOpportunities", "Opportunities"],
  ["publishedOpportunities", "Published"],
  ["draftOpportunities", "Drafts"],
  ["closedOrExpiredOpportunities", "Closed or expired"],
  ["totalApplications", "Applications"],
];

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : "Date unavailable";
}

function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    adminService
      .getDashboard()
      .then((result) => {
        if (active) setDashboard(result);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load platform statistics.",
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
        <p className="guest-eyebrow">PLATFORM OVERVIEW</p>
        <h1>Admin Dashboard</h1>
        <p>Monitor platform activity and review account and content status.</p>
      </header>
      {isLoading ? (
        <LoadingState message="Loading platform data..." />
      ) : error ? (
        <ErrorState title="Dashboard unavailable" message={error} />
      ) : (
        <>
          <div className="admin-stat-grid">
            {statCards.map(([key, title]) => (
              <ContentCard
                className="admin-stat-card"
                key={key}
                title={title}
                titleLevel={3}
              >
                <p className="admin-stat-value">
                  {dashboard?.stats?.[key] ?? 0}
                </p>
              </ContentCard>
            ))}
          </div>
          <ContentCard className="admin-panel" title="Recent platform activity">
            {dashboard?.recentActivities?.length ? (
              <div className="admin-activity-list">
                {dashboard.recentActivities.map((activity) => (
                  <article className="admin-activity-row" key={activity.id}>
                    <div>
                      <strong>{activity.description}</strong>
                      {activity.previousStatus && activity.newStatus && (
                        <p>
                          {activity.previousStatus} → {activity.newStatus}
                        </p>
                      )}
                      {activity.reason && <span>{activity.reason}</span>}
                    </div>
                    <time dateTime={activity.createdAt}>
                      {formatDate(activity.createdAt)}
                    </time>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState title="No moderation activity yet">
                Admin account and opportunity actions will be recorded here.
              </EmptyState>
            )}
          </ContentCard>
        </>
      )}
    </main>
  );
}

export default AdminDashboard;
