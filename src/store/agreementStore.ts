import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { Agreement, AgreementSummary, AgreementStatus } from '../types/agreement.types';
import { agreementsService } from '../services/agreements/agreements.service';

interface AgreementStore {
  agreements: AgreementSummary[];
  currentAgreement: Agreement | null;
  isLoading: boolean;
  error: string | null;
  unsubscribe: (() => void) | null;
  fetchAgreements: (filters?: { status?: AgreementStatus }) => Promise<void>;
  subscribeToAgreements: (filters?: { status?: AgreementStatus }) => void;
  fetchAgreement: (id: string) => Promise<void>;
  cancelSubscription: () => void;
  clearCurrentAgreement: () => void;
  clearError: () => void;
}

export const useAgreementStore = create<AgreementStore>()(
  immer((set, get) => ({
    agreements: [],
    currentAgreement: null,
    isLoading: false,
    error: null,
    unsubscribe: null,

    fetchAgreements: async (filters) => {
      set((state) => {
        state.isLoading = true;
        state.error = null;
      });
      try {
        const agreements = await agreementsService.listAgreements(filters);
        set((state) => {
          state.agreements = agreements;
          state.isLoading = false;
        });
      } catch (error: any) {
        set((state) => {
          state.error = error.message;
          state.isLoading = false;
        });
      }
    },

    subscribeToAgreements: (filters) => {
      const { unsubscribe: prev } = get();
      prev?.();

      const unsub = agreementsService.subscribeToAgreements(
        (agreements) => {
          set((state) => {
            state.agreements = agreements;
          });
        },
        filters,
      );

      set((state) => {
        state.unsubscribe = unsub;
      });
    },

    fetchAgreement: async (id) => {
      set((state) => {
        state.isLoading = true;
        state.error = null;
      });
      try {
        const agreement = await agreementsService.getAgreement(id);
        set((state) => {
          state.currentAgreement = agreement;
          state.isLoading = false;
        });
      } catch (error: any) {
        set((state) => {
          state.error = error.message;
          state.isLoading = false;
        });
      }
    },

    cancelSubscription: () => {
      const { unsubscribe } = get();
      unsubscribe?.();
      set((state) => {
        state.unsubscribe = null;
      });
    },

    clearCurrentAgreement: () => {
      set((state) => {
        state.currentAgreement = null;
      });
    },

    clearError: () => {
      set((state) => {
        state.error = null;
      });
    },
  })),
);
