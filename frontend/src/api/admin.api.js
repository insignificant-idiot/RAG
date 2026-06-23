import api from "./axios";

/* User Management */

/**
 * List customers
 * GET /api/users/
 */
export const getUsers = async (params = {}) => {
  const response = await api.get("/api/users/", {
    params,
  });

  return response.data;
};

/**
 * Deactivate customer
 * PATCH /api/users/{id}/
 */
export const deactivateUser = async (userId) => {
  const response = await api.patch(`/api/users/${userId}/`);

  return response.data;
};

/* Agent Management */

/**
 * List agents
 * GET /api/agent/profile/
 */
export const getAgents = async () => {
  const response = await api.get("/api/agent/profile/");

  return response.data;
};

/**
 * Get single agent
 * GET /api/agent/profile/{id}/
 */
export const getAgent = async (agentId) => {
  const response = await api.get(`/api/agent/profile/${agentId}/`);

  return response.data;
};

/**
 * Create agent
 * POST /api/agent/profile/
 */
export const createAgent = async (payload) => {
  const response = await api.post("/api/agent/profile/", payload);

  return response.data;
};

/**
 * Replace agent
 * PUT /api/agent/profile/{id}/
 */
export const updateAgent = async (agentId, payload) => {
  const response = await api.put(`/api/agent/profile/${agentId}/`, payload);

  return response.data;
};

/**
 * Partial update agent
 * PATCH /api/agent/profile/{id}/
 */
export const patchAgent = async (agentId, payload) => {
  const response = await api.patch(`/api/agent/profile/${agentId}/`, payload);

  return response.data;
};

/**
 * Delete agent
 * DELETE /api/agent/profile/{id}/
 */
export const deleteAgent = async (agentId) => {
  const response = await api.delete(`/api/agent/profile/${agentId}/`);

  return response.data;
};

/* FAQ Management */

/**
 * List FAQs
 * GET /api/admin/faq/
 */
export const getFaqs = async () => {
  const response = await api.get("/api/admin/faq/");

  return response.data;
};

/**
 * Get FAQ
 * GET /api/admin/faq/{id}/
 */
export const getFaq = async (faqId) => {
  const response = await api.get(`/api/admin/faq/${faqId}/`);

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
 * Replace FAQ
 * PUT /api/admin/faq/{id}/
 */
export const updateFaq = async (faqId, payload) => {
  const response = await api.put(`/api/admin/faq/${faqId}/`, payload);

  return response.data;
};

/**
 * Partial update FAQ
 * PATCH /api/admin/faq/{id}/
 */
export const patchFaq = async (faqId, payload) => {
  const response = await api.patch(`/api/admin/faq/${faqId}/`, payload);

  return response.data;
};

/**
 * Delete FAQ
 * DELETE /api/admin/faq/{id}/
 */
export const deleteFaq = async (faqId) => {
  const response = await api.delete(`/api/admin/faq/${faqId}/`);

  return response.data;
};

/* Knowledge Base */

/**
 * List KB documents
 * GET /api/admin/kb/
 */
export const getKbDocuments = async () => {
  const response = await api.get("/api/admin/kb/");

  return response.data;
};

/**
 * Get KB document
 * GET /api/admin/kb/{id}/
 */
export const getKbDocument = async (documentId) => {
  const response = await api.get(`/api/admin/kb/${documentId}/`);

  return response.data;
};

/**
 * Create KB document
 * POST /api/admin/kb/
 */
export const createKbDocument = async (payload) => {
  const config = payload instanceof FormData ? { headers: { "Content-Type": "multipart/form-data" } } : {};
  const response = await api.post("/api/admin/kb/", payload, config);

  return response.data;
};

/**
 * Replace KB document
 * PUT /api/admin/kb/{id}/
 */
export const updateKbDocument = async (documentId, payload) => {
  const config = payload instanceof FormData ? { headers: { "Content-Type": "multipart/form-data" } } : {};
  const response = await api.put(`/api/admin/kb/${documentId}/`, payload, config);

  return response.data;
};

/**
 * Partial update KB document
 * PATCH /api/admin/kb/{id}/
 */
export const patchKbDocument = async (documentId, payload) => {
  const config = payload instanceof FormData ? { headers: { "Content-Type": "multipart/form-data" } } : {};
  const response = await api.patch(`/api/admin/kb/${documentId}/`, payload, config);

  return response.data;
};

/**
 * Delete KB document
 * DELETE /api/admin/kb/{id}/
 */
export const deleteKbDocument = async (documentId) => {
  const response = await api.delete(`/api/admin/kb/${documentId}/`);

  return response.data;
};

/**
 * Reindex KB documents
 * POST /api/admin/kb/reindex/
 */
export const reindexKbDocuments = async () => {
  const response = await api.post("/api/admin/kb/reindex/");

  return response.data;
};


/* Retry FAQ */
/**
 * Retry failed FAQ processing
 * POST /api/admin/faq/{id}/retry/
 */
export const retryFaq = async (faqId) => {
  const response = await api.post(`/api/admin/faq/${faqId}/retry/`);
  return response.data;
};

/* Retry KB Document */
/**
 * Retry failed KB document processing
 * POST /api/admin/kb/{id}/retry/
 */
export const retryKbDocument = async (documentId) => {
  const response = await api.post(`/api/admin/kb/${documentId}/retry/`);
  return response.data;
};