"use client";

import { updateRefundStatus } from "@/actions/bookingActions";
import { parseServerActionResult } from "@/utils/utils";
import { Select } from "flowbite-react";
import { useTransition } from "react";
import toast from "react-hot-toast";

interface RefundStatusDropdownProps {
  bookingId: string;
  currentStatus: string;
}

export default function RefundStatusDropdown({
  bookingId,
  currentStatus,
}: RefundStatusDropdownProps) {
  const [loading, startTransition] = useTransition();

  const handleStatusChange = (newStatus: string) => {
    if (newStatus === currentStatus) return;

    startTransition(() => {
      const promise = parseServerActionResult(
        updateRefundStatus(bookingId, newStatus)
      );

      toast.promise(promise, {
        loading: "Updating refund status...",
        success: (data) => data,
        error: (err) => (err as Error).message,
      });
    });
  };

  return (
    <Select
      value={currentStatus}
      onChange={(e) => handleStatusChange(e.target.value)}
      disabled={loading}
      className="min-w-32"
    >
      <option value="Pending">Pending</option>
      <option value="Completed">Completed</option>
    </Select>
  );
}