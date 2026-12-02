import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import EmptyState from "../../components/EmptyState";
import OpportunityCard from "../components/OpportunityCard";
import OpportunityFilters from "../components/OpportunityFilters";
import { mockOpportunities } from "../data/opportunities.mock";

const PAGE_SIZE = 4;

function OpportunitiesPage() {
  const [searchParams] = useSearchParams();
  const requestedType = searchParams.get("type");
  const initialType = ["scholarship", "internship"].includes(requestedType)
    ? requestedType
    : "all";
  const [filters, setFilters] = useState({
    search: "",
    type: initialType,
    status: "all",
    deadline: "all",
  });
  const [page, setPage] = useState(1);
  const statuses = [...new Set(mockOpportunities.map(({ status }) => status))];

  const filteredOpportunities = useMemo(() => {
    const searchTerm = filters.search.trim().toLowerCase();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return mockOpportunities.filter((opportunity) => {
      const matchesSearch =
        !searchTerm ||
        opportunity.title.toLowerCase().includes(searchTerm) ||
        opportunity.organization.toLowerCase().includes(searchTerm);
      const matchesType =
        filters.type === "all" ||
        opportunity.opportunityType === filters.type;
      const matchesStatus =
        filters.status === "all" || opportunity.status === filters.status;
      const deadline = new Date(`${opportunity.deadline}T00:00:00`);
      const matchesDeadline =
        filters.deadline === "all" ||
        (filters.deadline === "upcoming" && deadline >= today) ||
        (filters.deadline === "expired" && deadline < today);

      return (
        matchesSearch && matchesType && matchesStatus && matchesDeadline
      );
    });
  }, [filters]);

  const pageCount = Math.max(
    1,
    Math.ceil(filteredOpportunities.length / PAGE_SIZE),
  );
  const visibleOpportunities = filteredOpportunities.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  function updateFilter(name, value) {
    setFilters((currentFilters) => ({
      ...currentFilters,
      [name]: value,
    }));
    setPage(1);
  }

  return (
    <main className="guest-page guest-container guest-section">
      <header className="guest-page-heading">
        <span className="guest-eyebrow">EXPLORE</span>
        <h1>Opportunities</h1>
        <p>Search scholarships and internships by title or organization.</p>
      </header>

      <OpportunityFilters
        filters={filters}
        statuses={statuses}
        onChange={updateFilter}
      />

      <div className="guest-results-heading" aria-live="polite">
        <p>
          {filteredOpportunities.length}{" "}
          {filteredOpportunities.length === 1 ? "opportunity" : "opportunities"}
        </p>
      </div>

      {visibleOpportunities.length ? (
        <>
          <div className="guest-opportunity-grid">
            {visibleOpportunities.map((opportunity) => (
              <OpportunityCard
                key={opportunity.id}
                opportunity={opportunity}
              />
            ))}
          </div>
          {filteredOpportunities.length > PAGE_SIZE && (
            <nav className="guest-pagination" aria-label="Opportunity pages">
              <button
                className="guest-button guest-button--secondary"
                type="button"
                disabled={page === 1}
                onClick={() => setPage((currentPage) => currentPage - 1)}
              >
                Previous
              </button>
              <span aria-live="polite">
                Page {page} of {pageCount}
              </span>
              <button
                className="guest-button guest-button--secondary"
                type="button"
                disabled={page === pageCount}
                onClick={() => setPage((currentPage) => currentPage + 1)}
              >
                Next
              </button>
            </nav>
          )}
        </>
      ) : (
        <EmptyState title="No matching opportunities">
          Try changing your search or filters.
        </EmptyState>
      )}
    </main>
  );
}

export default OpportunitiesPage;
