import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ContentCard from "../../components/ContentCard";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import adminService from "../../services/adminService";
import AdminStatusControl from "../components/AdminStatusControl";
import "../styles/admin.css";

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString() : "Date unavailable";
}

function AdminOrganizations() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState({ search: "", status: "all", page: 1 });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    adminService
      .getOrganizations(query)
      .then((response) => {
        if (active) setResult(response);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load organization accounts.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, reload]);

  async function changeStatus(organization, decision) {
    await adminService.updateOrganizationStatus(organization.id, decision);
    setIsLoading(true);
    setReload((current) => current + 1);
  }

  function applyFilters(event) {
    event.preventDefault();
    setError("");
    setIsLoading(true);
    setQuery({ search, status, page: 1 });
  }

  return (
    <main className="admin-page">
      <header className="admin-page-heading">
        <p className="guest-eyebrow">ACCOUNT MANAGEMENT</p>
        <h1>Organizations</h1>
        <p>Review organization profiles and their published platform activity.</p>
      </header>
      <ContentCard
        className="admin-panel admin-filter-panel"
        title="Search and filter"
      >
        <form className="admin-filter-form" onSubmit={applyFilters}>
          <label>
            Search
            <input
              maxLength={100}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Organization name or contact email"
              value={search}
            />
          </label>
          <label>
            Account status
            <select onChange={(event) => setStatus(event.target.value)} value={status}>
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
          </label>
          <button className="guest-button guest-button--secondary" type="submit">
            Apply filters
          </button>
        </form>
      </ContentCard>
      {error && <ErrorState title="Organization list unavailable" message={error} />}
      {isLoading ? (
        <LoadingState message="Loading organization accounts..." />
      ) : result?.organizations?.length ? (
        <ContentCard
          className="admin-panel"
          title={`${result.pagination.totalItems} organization accounts`}
        >
          <div className="admin-record-list">
            {result.organizations.map((organization) => (
              <article className="admin-record-row" key={organization.id}>
                <div className="admin-record-main">
                  <h2>
                    <Link to={`/admin/organizations/${organization.id}`}>
                      {organization.name}
                    </Link>
                  </h2>
                  <p>{organization.user?.fullName}</p>
                  <a href={`mailto:${organization.user?.email}`}>
                    {organization.user?.email}
                  </a>
                  <span>
                    Registered {formatDate(organization.user?.createdAt)}
                  </span>
                </div>
                <div className="admin-record-actions">
                  <span className={`admin-status admin-status--${organization.user?.status}`}>
                    {organization.user?.status}
                  </span>
                  <AdminStatusControl
                    label="organization account"
                    onSubmit={(decision) => changeStatus(organization, decision)}
                    status={organization.user?.status}
                  />
                </div>
              </article>
            ))}
          </div>
          {result.pagination.totalPages > 1 && (
            <nav aria-label="Organization pages" className="admin-pagination">
              <button
                className="guest-button guest-button--secondary"
                disabled={query.page <= 1}
                onClick={() => {
                  setIsLoading(true);
                  setQuery((current) => ({ ...current, page: current.page - 1 }));
                }}
                type="button"
              >
                Previous
              </button>
              <span>
                Page {result.pagination.page} of {result.pagination.totalPages}
              </span>
              <button
                className="guest-button guest-button--secondary"
                disabled={query.page >= result.pagination.totalPages}
                onClick={() => {
                  setIsLoading(true);
                  setQuery((current) => ({ ...current, page: current.page + 1 }));
                }}
                type="button"
              >
                Next
              </button>
            </nav>
          )}
        </ContentCard>
      ) : (
        <EmptyState title="No organization accounts found">
          Organization profiles without a linked account are not listed for account management.
        </EmptyState>
      )}
    </main>
  );
}

export default AdminOrganizations;
