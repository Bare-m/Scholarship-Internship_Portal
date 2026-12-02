import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ContentCard from "../../components/ContentCard";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import organizationService from "../services/organizationService";
import OrganizationPageNav from "../components/OrganizationPageNav";
import "../styles/organization.css";

const statuses = ["all", "draft", "published", "closed", "archived", "expired"];

function OrganizationOpportunities() {
  const [filters, setFilters] = useState({
    search: "",
    type: "all",
    status: "all",
  });
  const [query, setQuery] = useState({ ...filters, page: 1 });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    let active = true;
    organizationService
      .getOpportunities(query)
      .then((response) => {
        if (active) setResult(response);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load your opportunities.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, retry]);

  async function changeStatus(opportunity, status) {
    setBusyId(opportunity.id);
    setError("");
    try {
      await organizationService.updateOpportunityStatus(opportunity.id, status);
      setIsLoading(true);
      setRetry((current) => current + 1);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to update the opportunity status.",
      );
    } finally {
      setBusyId("");
    }
  }

  function applyFilters(event) {
    event.preventDefault();
    setIsLoading(true);
    setError("");
    setQuery({ ...filters, page: 1 });
  }

  return (
    <main className="guest-container guest-section organization-page">
      <header className="guest-page-heading">
        <p className="guest-eyebrow">OPPORTUNITY MANAGEMENT</p>
        <h1>My Opportunities</h1>
        <p>Create, update, publish, and close your organization’s listings.</p>
      </header>
      <OrganizationPageNav />

      <div className="organization-page-actions">
        <Link
          className="guest-button guest-button--primary"
          to="/organization/opportunities/new"
        >
          Create opportunity
        </Link>
      </div>
      <ContentCard
        className="organization-panel organization-filter-panel"
        title="Search and filter"
      >
        <form className="organization-filters" onSubmit={applyFilters}>
          <label>
            Search opportunities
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
      </ContentCard>

      {error && (
        <ErrorState title="Unable to update opportunities" message={error} />
      )}
      {isLoading ? (
        <LoadingState message="Loading your opportunities..." />
      ) : result?.opportunities?.length ? (
        <ContentCard
          className="organization-panel organization-opportunity-list-panel"
          title={`${result.pagination.totalItems} ${
            result.pagination.totalItems === 1 ? "opportunity" : "opportunities"
          }`}
        >
          <div className="organization-list">
            {result.opportunities.map((opportunity) => (
              <article className="organization-list-row" key={opportunity.id}>
                <div>
                  <h3>{opportunity.title}</h3>
                  <p>
                    {opportunity.type} · {opportunity.category?.name || "Category"}
                  </p>
                  <span>
                    Deadline:{" "}
                    {new Date(opportunity.deadline).toLocaleDateString()}
                  </span>
                </div>
                <div className="organization-row-actions">
                  <span className={`organization-status organization-status--${opportunity.status}`}>
                    {opportunity.status}
                  </span>
                  <Link
                    className="guest-button guest-button--secondary"
                    to={`/organization/opportunities/${opportunity.id}/edit`}
                  >
                    Edit
                  </Link>
                  <select
                    aria-label={`Change status for ${opportunity.title}`}
                    disabled={busyId === opportunity.id}
                    onChange={(event) => {
                      if (event.target.value) {
                        changeStatus(opportunity, event.target.value);
                        event.target.value = "";
                      }
                    }}
                    value=""
                  >
                    <option value="">Change status</option>
                    {(opportunity.status === "draft"
                      ? ["published", "closed", "archived"]
                      : opportunity.status === "published"
                        ? ["draft", "closed", "archived"]
                        : opportunity.status === "closed"
                          ? ["draft", "published", "archived"]
                          : []
                    ).map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </article>
            ))}
          </div>
          {result.pagination.totalPages > 1 && (
            <nav aria-label="Opportunity pages" className="organization-pagination">
              <button
                className="guest-button guest-button--secondary"
                disabled={query.page <= 1}
                onClick={() =>
                  setQuery((current) => ({ ...current, page: current.page - 1 }))
                }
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
                onClick={() =>
                  setQuery((current) => ({ ...current, page: current.page + 1 }))
                }
                type="button"
              >
                Next
              </button>
            </nav>
          )}
        </ContentCard>
      ) : (
        <EmptyState title="No matching opportunities">
          Create an opportunity or change your filters to see other listings.
        </EmptyState>
      )}
    </main>
  );
}

export default OrganizationOpportunities;
