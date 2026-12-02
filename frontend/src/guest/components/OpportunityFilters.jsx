function OpportunityFilters({
  filters,
  categories,
  isCategoriesLoading,
  categoriesError,
  onChange,
}) {
  return (
    <form className="guest-filters" onSubmit={(event) => event.preventDefault()}>
      <label className="guest-filter-search">
        <span>Keyword</span>
        <input
          type="search"
          value={filters.search}
          onChange={(event) => onChange("search", event.target.value)}
          placeholder="Title, organization, or description"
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
        <span>Category</span>
        <select
          value={filters.categoryId}
          disabled={isCategoriesLoading || Boolean(categoriesError)}
          onChange={(event) => onChange("categoryId", event.target.value)}
        >
          <option value="all">
            {isCategoriesLoading ? "Loading categories..." : "All categories"}
          </option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span>Status</span>
        <select
          value={filters.status}
          onChange={(event) => onChange("status", event.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
        </select>
      </label>
    </form>
  );
}

export default OpportunityFilters;
