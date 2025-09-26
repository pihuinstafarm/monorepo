import { create } from "zustand";
import { DateInfo, DateState } from "@/types";

interface Cache {
  [key: string]: DateInfo[];
}

interface DateInfoStore {
  data: Cache;
  actions: {
    updateDateInfo: (
      year: number,
      month: number,
      data: DateInfo[],
      propertyId: string
    ) => void;
    overrideCache: (data: Cache) => void;
  };
}

const serializeKey = (year: number, month: number, propertyId: string) =>
  `${propertyId}_${year}/${month}`;

const useDateInfoStore = create<DateInfoStore>((set) => ({
  data: {},
  actions: {
    updateDateInfo(year, month, data, propertyId) {
      return set((state) => ({
        data: { ...state.data, [serializeKey(year, month, propertyId)]: data },
      }));
    },
    overrideCache(data) {
      set((state) => ({ data }));
    },
  },
}));

export const useDateInfo = () => {
  const data = useDateInfoStore((state) => state.data);
  const actions = useDateInfoStore((state) => state.actions);

  const getDateInfo = (
    _date: Date,
    propertyId: string | undefined
  ): DateInfo => {
    if (!propertyId) {
      return {
        status: DateState.LOADING,
        price: null,
      };
    }

    const year = _date.getFullYear();
    const month = _date.getMonth() + 1;
    const date = _date.getDate();
    const key = serializeKey(year, month, propertyId);
    
    if (data[key]) {
      // Check if we have data for this specific date
      if (data[key].length >= date && data[key][date - 1]) {
        return data[key][date - 1];
      }
    }

    // Return loading state if no data available
    return {
      status: DateState.LOADING,
      price: null,
    };
  };

  const updateDateInfo = (
    year: number,
    month: number,
    _data: DateInfo[],
    propertyId: string | undefined
  ) => {
    if (!propertyId) return;
    
    const key = serializeKey(year, month, propertyId);
    // Always update the data to ensure we have the latest information
    actions.updateDateInfo(year, month, _data, propertyId);
  };

  const resetProperty = (propertyId: string) => {
    const n: { [key: string]: DateInfo[] } = {};
    Object.keys(data).forEach((key) => {
      if (!key.startsWith(propertyId)) {
        n[key] = data[key];
      }
    });
    actions.overrideCache(n);
  };

  const reset = () => {
    actions.overrideCache({});
  };

  return {
    getDateInfo,
    resetProperty,
    updateDateInfo,
    reset,
  };
};
