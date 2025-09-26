import { useCallback } from "react";
import { DateState } from "@/types";
export default function useBookingManager() {
  const getDateState = useCallback((_date: Date) => DateState.IDLE, []);

  return {
    getDateState,
  };
}
