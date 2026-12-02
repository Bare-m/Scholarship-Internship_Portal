import { useEffect, useState } from "react";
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

function AdminStudents() {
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
      .getStudents(query)
      .then((response) => {
        if (active) setResult(response);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.message || "Unable to load students.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, reload]);

  async function changeStatus(student, decision) {
    await adminService.updateStudentStatus(student.id, decision);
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
        <h1>Students</h1>
        <p>Review basic account details and suspend or reactivate student access.</p>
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
              placeholder="Name, email, institution, or program"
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
      {error && <ErrorState title="Student list unavailable" message={error} />}
      {isLoading ? (
        <LoadingState message="Loading student accounts..." />
      ) : result?.students?.length ? (
        <ContentCard
          className="admin-panel"
          title={`${result.pagination.totalItems} student accounts`}
        >
          <div className="admin-record-list">
            {result.students.map((student) => (
              <article className="admin-record-row" key={student.id}>
                <div className="admin-record-main">
                  <h2>{student.fullName}</h2>
                  <a href={`mailto:${student.email}`}>{student.email}</a>
                  <p>
                    {[student.institution, student.program, student.studyLevel]
                      .filter(Boolean)
                      .join(" · ") || "No education details provided"}
                  </p>
                  <span>Registered {formatDate(student.createdAt)}</span>
                </div>
                <div className="admin-record-actions">
                  <span className={`admin-status admin-status--${student.status}`}>
                    {student.status}
                  </span>
                  <AdminStatusControl
                    label="student account"
                    onSubmit={(decision) => changeStatus(student, decision)}
                    status={student.status}
                  />
                </div>
              </article>
            ))}
          </div>
          {result.pagination.totalPages > 1 && (
            <nav aria-label="Student pages" className="admin-pagination">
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
        <EmptyState title="No students found">
          Try a different search or status filter.
        </EmptyState>
      )}
    </main>
  );
}

export default AdminStudents;
