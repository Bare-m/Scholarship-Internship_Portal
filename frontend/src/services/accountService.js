import apiClient from "./apiClient";

const accountService = {
  async getProfile() {
    const response = await apiClient.get("/account/profile");
    return response.data.profile;
  },

  async updateProfile(payload) {
    const response = await apiClient.patch("/account/profile", payload);
    return response.data.profile;
  },

  async getFavorites() {
    const response = await apiClient.get("/account/favorites");
    return response.data.favorites;
  },

  async addFavorite(opportunityId) {
    const response = await apiClient.post("/account/favorites", {
      opportunityId,
    });
    return response.data.favorite;
  },

  async removeFavorite(opportunityId) {
    const response = await apiClient.delete(
      `/account/favorites/${opportunityId}`,
    );
    return response.data;
  },

  async getApplications() {
    const response = await apiClient.get("/account/applications");
    return response.data.applications;
  },

  async submitApplication(payload) {
    const response = await apiClient.post("/account/applications", payload);
    return response.data.application;
  },

  async getApplication(applicationId) {
    const response = await apiClient.get(
      `/account/applications/${applicationId}`,
    );
    return response.data.application;
  },

  async withdrawApplication(applicationId) {
    const response = await apiClient.post(
      `/account/applications/${applicationId}/withdraw`,
    );
    return response.data.application;
  },
};

export default accountService;
