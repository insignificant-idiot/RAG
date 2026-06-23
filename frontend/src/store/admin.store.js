import { create } from "zustand";

import {
  getUsers,
  deactivateUser,
  getAgents,
  getAgent,
  createAgent,
  updateAgent,
  patchAgent,
  deleteAgent,
  getFaqs,
  getFaq,
  createFaq,
  updateFaq,
  patchFaq,
  deleteFaq,
  getKbDocuments,
  getKbDocument,
  createKbDocument,
  updateKbDocument,
  patchKbDocument,
  deleteKbDocument,
  retryFaq,
  retryKbDocument,
  reindexKbDocuments,
} from "../api/admin.api";

const useAdminStore = create((set, get) => ({
  /* State */

  users: [],
  agents: [],
  faqs: [],
  kbDocuments: [],

  selectedAgent: null,
  selectedFaq: null,
  selectedKbDocument: null,

  isLoading: false,
  isSubmitting: false,

  error: null,

  /* Utilities */

  setError: (error) => {
    set({ error });
  },

  clearError: () => {
    set({ error: null });
  },

  /* Users */

  fetchUsers: async (params = {}) => {
    try {
      set({
        isLoading: true,
        error: null,
      });

      const data = await getUsers(params);

      set({
        users: data,
      });

      return data;
    } catch (error) {
      const message = error?.response?.data?.detail || "Failed to load users";

      set({
        error: message,
      });

      throw error;
    } finally {
      set({
        isLoading: false,
      });
    }
  },

  deactivateUser: async (userId) => {
    try {
      set({
        isSubmitting: true,
        error: null,
      });

      const data = await deactivateUser(userId);

      set((state) => ({
        users: state.users.map((user) =>
          user.id === userId
            ? {
                ...user,
                is_active: false,
              }
            : user,
        ),
      }));

      return data;
    } catch (error) {
      const message =
        error?.response?.data?.detail || "Failed to deactivate user";

      set({
        error: message,
      });

      throw error;
    } finally {
      set({
        isSubmitting: false,
      });
    }
  },

  /* Agents */

  fetchAgents: async () => {
    try {
      set({
        isLoading: true,
        error: null,
      });

      const data = await getAgents();

      set({
        agents: data,
      });

      return data;
    } catch (error) {
      const message = error?.response?.data?.detail || "Failed to load agents";

      set({
        error: message,
      });

      throw error;
    } finally {
      set({
        isLoading: false,
      });
    }
  },

  fetchAgent: async (agentId) => {
    const data = await getAgent(agentId);

    set({
      selectedAgent: data,
    });

    return data;
  },

  createAgent: async (payload) => {
    try {
      set({
        isSubmitting: true,
        error: null,
      });

      const data = await createAgent(payload);

      set((state) => ({
        agents: [data, ...state.agents],
      }));

      return data;
    } finally {
      set({
        isSubmitting: false,
      });
    }
  },

  updateAgent: async (agentId, payload) => {
    try {
      set({
        isSubmitting: true,
      });

      const data = await updateAgent(agentId, payload);

      set((state) => ({
        agents: state.agents.map((agent) =>
          agent.id === agentId ? data : agent,
        ),
        selectedAgent: data,
      }));

      return data;
    } finally {
      set({
        isSubmitting: false,
      });
    }
  },

  patchAgent: async (agentId, payload) => {
    try {
      set({
        isSubmitting: true,
      });

      const data = await patchAgent(agentId, payload);

      set((state) => ({
        agents: state.agents.map((agent) =>
          agent.id === agentId ? data : agent,
        ),
        selectedAgent: data,
      }));

      return data;
    } finally {
      set({
        isSubmitting: false,
      });
    }
  },

  deleteAgent: async (agentId) => {
    try {
      set({
        isSubmitting: true,
      });

      const data = await deleteAgent(agentId);

      set((state) => ({
        agents: state.agents.filter((agent) => agent.id !== agentId),
        selectedAgent: null,
      }));

      return data;
    } finally {
      set({
        isSubmitting: false,
      });
    }
  },

  /* FAQ */

  fetchFaqs: async () => {
    const data = await getFaqs();

    set({
      faqs: data,
    });

    return data;
  },

  fetchFaq: async (faqId) => {
    const data = await getFaq(faqId);

    set({
      selectedFaq: data,
    });

    return data;
  },

  createFaq: async (payload) => {
    const data = await createFaq(payload);

    set((state) => ({
      faqs: [data, ...state.faqs],
    }));

    return data;
  },

  updateFaq: async (faqId, payload) => {
    const data = await updateFaq(faqId, payload);

    set((state) => ({
      faqs: state.faqs.map((faq) => (faq.id === faqId ? data : faq)),
      selectedFaq: data,
    }));

    return data;
  },

  patchFaq: async (faqId, payload) => {
    const data = await patchFaq(faqId, payload);

    set((state) => ({
      faqs: state.faqs.map((faq) => (faq.id === faqId ? data : faq)),
      selectedFaq: data,
    }));

    return data;
  },

  deleteFaq: async (faqId) => {
    const data = await deleteFaq(faqId);

    set((state) => ({
      faqs: state.faqs.filter((faq) => faq.id !== faqId),
      selectedFaq: null,
    }));

    return data;
  },

  /* Knowledge Base */

  fetchKbDocuments: async () => {
    const data = await getKbDocuments();

    set({
      kbDocuments: data,
    });

    return data;
  },

  fetchKbDocument: async (documentId) => {
    const data = await getKbDocument(documentId);

    set({
      selectedKbDocument: data,
    });

    return data;
  },

  createKbDocument: async (payload) => {
    const data = await createKbDocument(payload);

    set((state) => ({
      kbDocuments: [data, ...state.kbDocuments],
    }));

    return data;
  },

  updateKbDocument: async (documentId, payload) => {
    const data = await updateKbDocument(documentId, payload);

    set((state) => ({
      kbDocuments: state.kbDocuments.map((doc) =>
        doc.id === documentId ? data : doc,
      ),
      selectedKbDocument: data,
    }));

    return data;
  },

  patchKbDocument: async (documentId, payload) => {
    const data = await patchKbDocument(documentId, payload);

    set((state) => ({
      kbDocuments: state.kbDocuments.map((doc) =>
        doc.id === documentId ? data : doc,
      ),
      selectedKbDocument: data,
    }));

    return data;
  },

  deleteKbDocument: async (documentId) => {
    const data = await deleteKbDocument(documentId);

    set((state) => ({
      kbDocuments: state.kbDocuments.filter((doc) => doc.id !== documentId),
      selectedKbDocument: null,
    }));

    return data;
  },

  retryFaq: async (faqId) => {
    try {
      set({ isSubmitting: true, error: null });
      const data = await retryFaq(faqId);
      await get().fetchFaqs();
      return data;
    } catch (error) {
      const message = error?.response?.data?.detail || "Failed to retry FAQ";
      set({ error: message });
      throw error;
    } finally {
      set({ isSubmitting: false });
    }
  },

  retryKbDocument: async (documentId) => {
    try {
      set({ isSubmitting: true, error: null });
      const data = await retryKbDocument(documentId);
      await get().fetchKbDocuments();
      return data;
    } catch (error) {
      const message =
        error?.response?.data?.detail || "Failed to retry document";
      set({ error: message });
      throw error;
    } finally {
      set({ isSubmitting: false });
    }
  },

  reindexKnowledgeBase: async () => {
    try {
      set({
        isSubmitting: true,
      });

      const data = await reindexKbDocuments();

      return data;
    } finally {
      set({
        isSubmitting: false,
      });
    }
  },
}));

export default useAdminStore;
