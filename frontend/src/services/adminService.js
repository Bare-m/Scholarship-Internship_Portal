import apiClient from "./apiClient";

const adminService = {
  async getDashboard() {
    const response = await apiClient.get("/admin/dashboard");
    return response.data;
  },

  async getOrganizations(params = {}) {
    const response = await apiClient.get("/admin/organizations", { params });
    return response.data;
  },

  async getOrganization(id) {
    const response = await apiClient.get(`/admin/organizations/${id}`);
    return response.data.organization;
  },

  async updateOrganizationStatus(id, payload) {
    const response = await apiClient.patch(
      `/admin/organizations/${id}/status`,
      payload,
    );
    return response.data.user;
  },

  async getStudents(params = {}) {
    const response = await apiClient.get("/admin/students", { params });
    return response.data;
  },

  async updateStudentStatus(id, payload) {
    const response = await apiClient.patch(
      `/admin/students/${id}/status`,
      payload,
    );
    return response.data.user;
  },

  async getOpportunities(params = {}) {
    const response = await apiClient.get("/admin/opportunities", { params });
    return response.data;
  },

  async getOpportunity(id) {
    const response = await apiClient.get(`/admin/opportunities/${id}`);
    return response.data.opportunity;
  },

  async moderateOpportunity(id, payload) {
    const response = await apiClient.patch(
      `/admin/opportunities/${id}/moderation`,
      payload,
    );
    return response.data.opportunity;
  },

  async getApplicationsOverview() {
    const response = await apiClient.get("/admin/applications/overview");
    return response.data.applications;
  },

  async getCategories() {
    const response = await apiClient.get("/admin/categories");
    return response.data.categories;
  },
};

export default adminService;
