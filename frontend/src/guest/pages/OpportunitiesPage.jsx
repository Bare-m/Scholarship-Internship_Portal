import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ContentCard from "../../components/ContentCard";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import OpportunityCard from "../components/OpportunityCard";
import OpportunityFilters from "../components/OpportunityFilters";
import guestService from "../services/guestService";

function OpportunitiesPage() {
  const [searchParams] = useSearchParams();
  const requestedType = searchParams.get("type");
  const initialType = ["scholarship", "internship"].includes(requestedType)
    ? requestedType
    : "all";
  const [filters, setFilters] = useState({
    search: "",
    type: initialType,
    categoryId: "all",
    status: "all",
  });
  const [opportunities, setOpportunities] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 0,
    totalItems: 0,
    totalPages: 0,
  });
  const [categories, setCategories] = useState([]);
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [categoryRetryCount, setCategoryRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;
    guestService
      .getCategories()
      .then((availableCategories) => {
        if (isMounted) {
          setCategories(availableCategories);
        }
      })
      .catch((requestError) => {
        if (isMounted) {
          setCategoriesError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Please try again.",
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsCategoriesLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [categoryRetryCount]);

  useEffect(() => {
    let isMounted = true;
    guestService
      .getOpportunities(filters)
      .then(({ opportunities: availableOpportunities, pagination: resultPagination }) => {
        if (isMounted) {
          setOpportunities(availableOpportunities);
          setPagination(resultPagination);
        }
      })
      .catch((requestError) => {
        if (isMounted) {
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Please try again.",
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [filters, retryCount]);

  function updateFilter(name, value) {
    setIsLoading(true);
    setError("");
    setFilters((currentFilters) => ({
      ...currentFilters,
      [name]: value,
    }));
  }

  function retryOpportunities() {
    setError("");
    setIsLoading(true);
    setRetryCount((count) => count + 1);
  }

  function retryCategories() {
    setCategoriesError("");
    setIsCategoriesLoading(true);
    setCategoryRetryCount((count) => count + 1);
  }

  return (
    <main className="guest-page guest-container guest-section">
      <ContentCard
        className="guest-opportunities-filter-card"
        title="Opportunities"
        titleLevel={1}
      >
        <OpportunityFilters
          filters={filters}
          categories={categories}
          isCategoriesLoading={isCategoriesLoading}
          categoriesError={categoriesError}
          onChange={updateFilter}
        />

        {categoriesError && (
          <div>
            <ErrorState
              title="Unable to load categories"
              message={categoriesError}
            />
            <button
              className="guest-button guest-button--secondary"
              type="button"
              onClick={retryCategories}
            >
              Retry categories
            </button>
          </div>
        )}
      </ContentCard>

      {isLoading ? (
        <LoadingState message="Loading available opportunities..." />
      ) : error ? (
        <div>
          <ErrorState
            title="Unable to load opportunities"
            message={error}
          />
          <button
            className="guest-button guest-button--secondary"
            type="button"
            onClick={retryOpportunities}
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="guest-results-heading" aria-live="polite">
            <p>
              {pagination.totalItems}{" "}
              {pagination.totalItems === 1
                ? "opportunity"
                : "opportunities"}
            </p>
          </div>

          {opportunities.length ? (
            <>
              <div className="guest-opportunity-grid">
                {opportunities.map((opportunity) => (
                  <OpportunityCard
                    key={opportunity.id}
                    opportunity={opportunity}
                  />
                ))}
              </div>
            </>
          ) : (
            <EmptyState title="No matching opportunities">
              Try changing your keyword or filters.
            </EmptyState>
          )}
        </>
      )}
    </main>
  );
}

export default OpportunitiesPage;
