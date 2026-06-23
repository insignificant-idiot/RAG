import api from "./axios";

/* Public FAQ Search */

/**
 * Search FAQs
 * GET /api/faq/search/?q=
 */
export const searchFaqs = async (query = "") => {
  const response = await api.get("/api/faq/search/", {
    params: {
      q: query,
    },
  });

  return response.data;
};

/* Admin FAQ Management */

/**
 * List all FAQs
 * GET /api/admin/faq/
 */
export const getFaqs = async () => {
  const response = await api.get("/api/admin/faq/");

  return response.data;
};

/**
 * Get single FAQ
 * GET /api/admin/faq/{id}/
 */
export const getFaq = async (id) => {
  const response = await api.get(`/api/admin/faq/${id}/`);

  return response.data;
};

/**
 * Create FAQ
 * POST /api/admin/faq/
 */
export const createFaq = async (payload) => {
  const response = await api.post("/api/admin/faq/", payload);

  return response.data;
};

/**
 * Update FAQ
 * PATCH /api/admin/faq/{id}/
 */
export const updateFaq = async (id, payload) => {
  const response = await api.patch(`/api/admin/faq/${id}/`, payload);

  return response.data;
};

/**
 * Replace FAQ
 * PUT /api/admin/faq/{id}/
 */
export const replaceFaq = async (id, payload) => {
  const response = await api.put(`/api/admin/faq/${id}/`, payload);

  return response.data;
};

/**
 * Delete FAQ
 * DELETE /api/admin/faq/{id}/
 */
export const deleteFaq = async (id) => {
  const response = await api.delete(`/api/admin/faq/${id}/`);

  return response.data;
};
