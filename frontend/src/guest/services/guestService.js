import apiClient from "../../services/apiClient";

const guestService = {
  async getFeatured() {
    const response = await apiClient.get("/guest/featured");
    const { scholarships, internships } = response.data;

    if (!Array.isArray(scholarships) || !Array.isArray(internships)) {
      throw new Error("The featured opportunities response was invalid.");
    }

    return { scholarships, internships };
  },

  async getCategories() {
    const response = await apiClient.get("/guest/categories");
    const { categories } = response.data;

    if (
      !Array.isArray(categories) ||
      categories.some(
        (category) =>
          typeof category.id !== "string" ||
          typeof category.name !== "string" ||
          typeof category.slug !== "string",
      )
    ) {
      throw new Error("The categories response was invalid.");
    }

    return categories;
  },

  async getOpportunities(filters) {
    const response = await apiClient.get("/guest/opportunities", {
      params: {
        search: filters.search,
        type: filters.type,
        categoryId: filters.categoryId,
        status: filters.status,
      },
    });
    const { opportunities, pagination } = response.data;

    if (
      !Array.isArray(opportunities) ||
      !pagination ||
      !Number.isInteger(pagination.page) ||
      !Number.isInteger(pagination.pageSize) ||
      !Number.isInteger(pagination.totalItems) ||
      !Number.isInteger(pagination.totalPages)
    ) {
      throw new Error("The opportunities response was invalid.");
    }

    return { opportunities, pagination };
  },

  async getOpportunity(id) {
    const response = await apiClient.get(`/guest/opportunities/${id}`);
    const { opportunity } = response.data;

    if (
      !opportunity ||
      typeof opportunity !== "object" ||
      !Array.isArray(opportunity.requirements) ||
      !Array.isArray(opportunity.benefits)
    ) {
      throw new Error("The opportunity details response was invalid.");
    }

    return opportunity;
  },

  async getContact() {
    const response = await apiClient.get("/guest/contact");
    const { contact } = response.data;

    if (!contact || typeof contact.email !== "string") {
      throw new Error("The contact information response was invalid.");
    }

    return contact;
  },
};

export default guestService;
