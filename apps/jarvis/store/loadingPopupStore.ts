import { create } from "zustand";

export enum LoadingStates {
  NONE,
  SUCCESS,
  ERROR,
  LOADING,
  CONFIRM,
}

interface LoadingPopupStore {
  data: {
    state: LoadingStates;
    successMessage?: string | undefined;
    error?: { message: string; info: boolean } | undefined;
    loadingMessage?: string | undefined;
    confirmMessage?: string | undefined;
    callback?: () => void;
  };
  actions: {
    hide: () => void;
    setLoading: (message?: string) => void;
    setSuccess: (message?: string) => void;
    setError: (message: string, info?: boolean) => void;
    setConfirm: (message?: string, callback?: () => void) => void;
  };
}

const useLoadingPopupStore = create<LoadingPopupStore>((set) => ({
  data: {
    state: LoadingStates.NONE,
    message: undefined,
  },
  actions: {
    hide: () =>
      set((state) => ({
        data: { ...state.data, state: LoadingStates.NONE },
      })),
    setLoading: (message) =>
      set((state) => ({
        data: {
          ...state.data,
          state: LoadingStates.LOADING,
          loadingMessage: message,
        },
      })),
    setSuccess: (message) =>
      set((state) => ({
        data: {
          ...state.data,
          state: LoadingStates.SUCCESS,
          successMessage: message,
        },
      })),
    setError: (message, info) =>
      set((state) => ({
        data: {
          ...state.data,
          state: LoadingStates.ERROR,
          error: {
            message,
            info: !!info,
          },
        },
      })),
    setConfirm: (message, callback) =>
      set((state) => ({
        data: {
          ...state.data,
          state: LoadingStates.CONFIRM,
          confirmMessage: message,
          callback,
        },
      })),
  },
}));

export const useLoadingState = () =>
  useLoadingPopupStore((state) => state.data);
export const usePopup = () => useLoadingPopupStore((state) => state.actions);
