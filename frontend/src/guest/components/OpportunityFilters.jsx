function OpportunityFilters({ filters, statuses, onChange }) {
  return (
    <form className="guest-filters" onSubmit={(event) => event.preventDefault()}>
      <label className="guest-filter-search">
        <span>Search title or organization</span>
        <input
          type="search"
          value={filters.search}
          onChange={(event) => onChange("search", event.target.value)}
          placeholder="e.g. design, university"
        />
      </label>

      <label>
        <span>Type</span>
        <select
          value={filters.type}
          onChange={(event) => onChange("type", event.target.value)}
        >
          <option value="all">All types</option>
          <option value="scholarship">Scholarships</option>
          <option value="internship">Internships</option>
        </select>
      </label>

      <label>
        <span>Status (display data)</span>
        <select
          value={filters.status}
          onChange={(event) => onChange("status", event.target.value)}
        >
          <option value="all">All statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span>Deadline</span>
        <select
          value={filters.deadline}
          onChange={(event) => onChange("deadline", event.target.value)}
        >
          <option value="all">Any deadline</option>
          <option value="upcoming">Upcoming</option>
          <option value="expired">Passed</option>
        </select>
      </label>
    </form>
  );
}

export default OpportunityFilters;
