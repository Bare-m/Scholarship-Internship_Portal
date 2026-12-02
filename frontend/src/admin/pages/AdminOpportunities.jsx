import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ContentCard from "../../components/ContentCard";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import adminService from "../../services/adminService";
import "../styles/admin.css";

const statuses = ["all", "published", "draft", "closed", "archived", "expired"];

function AdminOpportunities() {
  const [filters, setFilters] = useState({
    search: "",
    organization: "",
    type: "all",
    status: "all",
  });
  const [query, setQuery] = useState({ ...filters, page: 1 });
  const [result, setResult] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    adminService
      .getOpportunities(query)
      .then((response) => {
        if (active) setResult(response);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load platform opportunities.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query]);

  useEffect(() => {
    let active = true;
    adminService
      .getCategories()
      .then((availableCategories) => {
        if (active) setCategories(availableCategories);
      })
      .catch((requestError) => {
        if (active) {
          setCategoryError(
            requestError.response?.data?.message ||
              "Unable to load platform categories.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  function applyFilters(event) {
    event.preventDefault();
    setError("");
    setIsLoading(true);
    setQuery({ ...filters, page: 1 });
  }

  return (
    <main className="admin-page">
      <header className="admin-page-heading">
        <p className="guest-eyebrow">CONTENT MODERATION</p>
        <h1>Opportunities</h1>
        <p>
          Review listings across the platform. Admin actions close or archive
          content; organizations retain responsibility for ordinary updates.
        </p>
      </header>
      <ContentCard
        className="admin-panel admin-filter-panel"
        title="Search and filter"
      >
        <form className="admin-filter-form admin-filter-form--wide" onSubmit={applyFilters}>
          <label>
            Search listing
            <input
              maxLength={100}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  search: event.target.value,
                }))
              }
              value={filters.search}
            />
          </label>
          <label>
            Organization
            <input
              maxLength={100}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  organization: event.target.value,
                }))
              }
              value={filters.organization}
            />
          </label>
          <label>
            Type
            <select
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  type: event.target.value,
                }))
              }
              value={filters.type}
            >
              <option value="all">All types</option>
              <option value="scholarship">Scholarships</option>
              <option value="internship">Internships</option>
            </select>
          </label>
          <label>
            Status
            <select
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  status: event.target.value,
                }))
              }
              value={filters.status}
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status === "all" ? "All statuses" : status}
                </option>
              ))}
            </select>
          </label>
          <button className="guest-button guest-button--secondary" type="submit">
            Apply filters
          </button>
        </form>
        <div className="admin-category-list">
          <strong>Platform categories</strong>
          {categoryError ? (
            <span className="admin-inline-error">{categoryError}</span>
          ) : categories.length ? (
            <div>
              {categories.map((category) => (
                <span key={category.id}>{category.name}</span>
              ))}
            </div>
          ) : (
            <span>Loading categories...</span>
          )}
        </div>
      </ContentCard>
      {error && <ErrorState title="Opportunity list unavailable" message={error} />}
      {isLoading ? (
        <LoadingState message="Loading platform opportunities..." />
      ) : result?.opportunities?.length ? (
        <ContentCard
          className="admin-panel"
          title={`${result.pagination.totalItems} opportunities`}
        >
          <div className="admin-record-list">
            {result.opportunities.map((opportunity) => (
              <article className="admin-record-row" key={opportunity.id}>
                <div className="admin-record-main">
                  <h2>
                    <Link to={`/admin/opportunities/${opportunity.id}`}>
                      {opportunity.title}
                    </Link>
                  </h2>
                  <p>
                    {opportunity.type} · {opportunity.category?.name || "Category"}
                  </p>
                  <span>
                    Owner:{" "}
                    {opportunity.organizationProfile?.name ||
                      opportunity.organization ||
                      "Unlinked organization"}
                  </span>
                </div>
                <span className={`admin-status admin-status--${opportunity.status}`}>
                  {opportunity.status}
                </span>
              </article>
            ))}
          </div>
          {result.pagination.totalPages > 1 && (
            <nav aria-label="Opportunity pages" className="admin-pagination">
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
        <EmptyState title="No opportunities found">
          Try a different keyword, organization, type, or status.
        </EmptyState>
      )}
    </main>
  );
}

export default AdminOpportunities;
