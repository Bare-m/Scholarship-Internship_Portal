import apiClient from "../../services/apiClient";

const organizationService = {
  async getProfile() {
    const response = await apiClient.get("/organization/profile");
    return response.data.organization;
  },

  async updateProfile(payload) {
    const response = await apiClient.patch("/organization/profile", payload);
    return response.data.organization;
  },

  async getDashboard() {
    const response = await apiClient.get("/organization/dashboard");
    return response.data;
  },

  async getOpportunities(params = {}) {
    const response = await apiClient.get("/organization/opportunities", {
      params,
    });
    return response.data;
  },

  async getOpportunity(id) {
    const response = await apiClient.get(`/organization/opportunities/${id}`);
    return response.data.opportunity;
  },

  async createOpportunity(payload) {
    const response = await apiClient.post(
      "/organization/opportunities",
      payload,
    );
    return response.data.opportunity;
  },

  async updateOpportunity(id, payload) {
    const response = await apiClient.patch(
      `/organization/opportunities/${id}`,
      payload,
    );
    return response.data.opportunity;
  },

  async updateOpportunityStatus(id, status) {
    const response = await apiClient.patch(
      `/organization/opportunities/${id}/status`,
      { status },
    );
    return response.data.opportunity;
  },

  async getApplications(params = {}) {
    const response = await apiClient.get("/organization/applications", {
      params,
    });
    return response.data;
  },

  async getApplication(id) {
    const response = await apiClient.get(`/organization/applications/${id}`);
    return response.data.application;
  },

  async updateApplicationStatus(id, payload) {
    const response = await apiClient.patch(
      `/organization/applications/${id}/status`,
      payload,
    );
    return response.data.application;
  },
};

export default organizationService;
