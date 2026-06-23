// store/ui.store.js
import { create } from "zustand";

const useUiStore = create((set) => ({
  isCreateTicketModalOpen: false,
  openCreateTicketModal: () => set({ isCreateTicketModalOpen: true }),
  closeCreateTicketModal: () => set({ isCreateTicketModalOpen: false }),
}));

export default useUiStore;
