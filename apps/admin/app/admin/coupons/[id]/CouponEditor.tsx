"use client";

import { createCoupon, editCoupon } from "@/actions/couponActions";
import MyButton from "@/components/MyButton";
import { Coupon } from "@/utils/types";
import { parseServerActionResult } from "@/utils/utils";
import { 
  Label, 
  TextInput, 
  Select, 
  Checkbox
} from "flowbite-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import toast from "react-hot-toast";

interface CouponEditorProps {
  data?: Coupon;
}

const daysOfWeek = [
  "Monday",
  "Tuesday", 
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

export default function CouponEditor(props: CouponEditorProps) {
  const [loading, startTransition] = useTransition();
  const [discountType, setDiscountType] = useState<"percentage" | "flat">("percentage");
  const [applicableDays, setApplicableDays] = useState<string[]>([]);
  const [isActive, setIsActive] = useState(true);
  const router = useRouter();

  const handleSubmit = (formData: FormData) => {
    // Add applicable days to form data
    formData.append("applicableDays", JSON.stringify(applicableDays));
    formData.append("isActive", isActive.toString());
    formData.append("discountType", discountType);

    startTransition(() => {
      let promise: Promise<string>;

      if (props.data) {
        const editCouponWithId = editCoupon.bind(null, props.data.id);
        promise = parseServerActionResult(editCouponWithId(formData));
      } else {
        promise = parseServerActionResult(createCoupon(formData));
      }

      toast.promise(promise, {
        loading: "Saving Coupon...",
        success: (data) => {
          if (!props.data) {
            router.push("/admin/coupons");
          }
          return data;
        },
        error: (err) => (err as Error).message,
      });
    });
  };

  const handleDayChange = (day: string, checked: boolean) => {
    if (checked) {
      setApplicableDays([...applicableDays, day]);
    } else {
      setApplicableDays(applicableDays.filter(d => d !== day));
    }
  };

  useEffect(() => {
    if (props.data) {
      const nameEl = document.getElementById("name") as HTMLInputElement;
      const codeEl = document.getElementById("code") as HTMLInputElement;
      const minBookingEl = document.getElementById("minBookingAmount") as HTMLInputElement;
      const maxDiscountEl = document.getElementById("maxDiscountAmount") as HTMLInputElement;
      const maxUsesEl = document.getElementById("maxUses") as HTMLInputElement;
      const usedCountEl = document.getElementById("usedCount") as HTMLInputElement;

      nameEl.value = props.data.name;
      codeEl.value = props.data.code;
      minBookingEl.value = props.data.minBookingAmount.toString();
      maxDiscountEl.value = props.data.maxDiscountAmount.toString();
      maxUsesEl.value = props.data.maxUses.toString();
      usedCountEl.value = props.data.usedCount.toString();

      if (props.data.discountPercentage) {
        setDiscountType("percentage");
        const percentageEl = document.getElementById("discountPercentage") as HTMLInputElement;
        percentageEl.value = props.data.discountPercentage;
      } else if (props.data.flatDiscount) {
        setDiscountType("flat");
        const flatEl = document.getElementById("flatDiscount") as HTMLInputElement;
        flatEl.value = props.data.flatDiscount.toString();
      }

      setIsActive(props.data.isActive ?? true);
      setApplicableDays(props.data.applicableDays || []);
    }
  }, [props.data]);

  return (
    <form action={handleSubmit} className="w-full max-w-4xl mx-auto">
      {/* Coupon Name and Code - Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <div className="mb-2 block">
            <Label htmlFor="name">Coupon Name</Label>
          </div>
          <TextInput
            id="name"
            name="name"
            type="text"
            placeholder="Enter coupon name"
            required
            className="w-full"
          />
        </div>

        <div>
          <div className="mb-2 block">
            <Label htmlFor="code">Coupon Code</Label>
          </div>
          <TextInput
            id="code"
            name="code"
            type="text"
            placeholder="Enter coupon code"
            required
            className="w-full"
            style={{ textTransform: 'uppercase' }}
          />
        </div>
      </div>

      {/* Discount Type - Full Width */}
      <div className="mb-6">
        <div className="mb-2 block">
          <Label htmlFor="discountType">Discount Type</Label>
        </div>
        <Select
          id="discountType"
          value={discountType}
          onChange={(e) => setDiscountType(e.target.value as "percentage" | "flat")}
          className="w-full"
        >
          <option value="percentage">Percentage</option>
          <option value="flat">Flat Amount</option>
        </Select>
      </div>

      {/* Discount Value - Full Width */}
      <div className="mb-6">
        {discountType === "percentage" ? (
          <div>
            <div className="mb-2 block">
              <Label htmlFor="discountPercentage">Discount Percentage</Label>
            </div>
            <TextInput
              id="discountPercentage"
              name="discountPercentage"
              type="number"
              placeholder="Enter discount percentage"
              min="0"
              max="100"
              step="0.01"
              required
              className="w-full"
            />
          </div>
        ) : (
          <div>
            <div className="mb-2 block">
              <Label htmlFor="flatDiscount">Flat Discount Amount</Label>
            </div>
            <TextInput
              id="flatDiscount"
              name="flatDiscount"
              type="number"
              placeholder="Enter flat discount amount"
              min="0"
              required
              className="w-full"
            />
          </div>
        )}
      </div>

      {/* Min and Max Amounts - Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <div className="mb-2 block">
            <Label htmlFor="minBookingAmount">Minimum Booking Amount</Label>
          </div>
          <TextInput
            id="minBookingAmount"
            name="minBookingAmount"
            type="number"
            placeholder="Enter minimum booking amount"
            min="0"
            required
            className="w-full"
          />
        </div>

        <div>
          <div className="mb-2 block">
            <Label htmlFor="maxDiscountAmount">Maximum Discount Amount</Label>
          </div>
          <TextInput
            id="maxDiscountAmount"
            name="maxDiscountAmount"
            type="number"
            placeholder="Enter maximum discount amount"
            min="0"
            required
            className="w-full"
          />
        </div>
      </div>

      {/* Max Uses and Used Count - Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <div className="mb-2 block">
            <Label htmlFor="maxUses">Maximum Uses</Label>
          </div>
          <TextInput
            id="maxUses"
            name="maxUses"
            type="number"
            placeholder="Enter maximum uses (0 for unlimited)"
            min="0"
            required
            className="w-full"
          />
        </div>

        {props.data && (
          <div>
            <div className="mb-2 block">
              <Label htmlFor="usedCount">Used Count</Label>
            </div>
            <TextInput
              id="usedCount"
              name="usedCount"
              type="number"
              placeholder="Used count"
              min="0"
              required
              className="w-full"
            />
          </div>
        )}
      </div>

      {/* Applicable Days - Full Width */}
      <div className="mb-6">
        <div className="mb-2 block">
          <Label>Applicable Days</Label>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {daysOfWeek.map((day) => (
            <div key={day} className="flex items-center gap-2">
              <Checkbox
                id={day}
                checked={applicableDays.includes(day)}
                onChange={(e) => handleDayChange(day, e.target.checked)}
              />
              <Label htmlFor={day} className="text-sm whitespace-nowrap">
                {day}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {/* Active Status - Full Width */}
      <div className="mb-6">
        <div className="flex items-center gap-2">
          <Checkbox
            id="isActive"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />
          <Label htmlFor="isActive">Active</Label>
        </div>
      </div>

      {/* Submit Button - Centered */}
      <div className="flex justify-center">
        <MyButton type="submit" loading={loading}>
          Submit
        </MyButton>
      </div>
    </form>
  );
}