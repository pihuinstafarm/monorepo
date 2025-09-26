import { _PropertyData, CustomerData, NewBookingData } from "@/types";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const bookingFormKey = "new-booking";
export const searchedCustomersKey = "searched-customers";

interface SearchCustomersQuery {
  query: string;
  result: CustomerData[];
}

export default {
  storeBookingForm: async (value: any) => {
    if (value === null) await AsyncStorage.removeItem(bookingFormKey);
    else await AsyncStorage.setItem(bookingFormKey, JSON.stringify(value));
  },

  getBookingForm: async (): Promise<NewBookingData | null> => {
    try {
      const value = await AsyncStorage.getItem(bookingFormKey);
      if (value !== null) {
        const data = JSON.parse(value);
        return data;
      }
      return null;
    } catch (err) {
      console.error(err);
      return null;
    }
  },

  storeSearchedCustomers: async (value: SearchCustomersQuery | null) => {
    // Disable Storing Customers
    // return null;
    if (value == null) {
      await AsyncStorage.removeItem(searchedCustomersKey);
    } else {
      await AsyncStorage.setItem(searchedCustomersKey, JSON.stringify(value));
    }
  },

  getSearchCustomers: async (): Promise<SearchCustomersQuery | null> => {
    // Disable Loading customers
    // return null;
    const value = await AsyncStorage.getItem(searchedCustomersKey);
    if (value !== null) {
      return JSON.parse(value);
    }
    return null;
  },
};
