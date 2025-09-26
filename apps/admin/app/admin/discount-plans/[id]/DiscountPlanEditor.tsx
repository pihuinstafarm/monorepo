"use client";

import { createDiscountPlan, editDiscountPlan } from "@/actions/discountPlanActions";
import MyButton from "@/components/MyButton";
import { DiscountPlanWithValues, DiscountPlanValue } from "@/utils/types";
import { parseServerActionResult } from "@/utils/utils";
import { Label, TextInput, Select, Button } from "flowbite-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import toast from "react-hot-toast";
import { HiPlus, HiTrash } from "react-icons/hi";

interface DiscountPlanEditorProps {
  data?: DiscountPlanWithValues;
}

interface DiscountTier {
  minDays: number;
  discountPercentage: string;
  flatDiscount: string;
}

export default function DiscountPlanEditor(props: DiscountPlanEditorProps) {
  const [loading, startTransition] = useTransition();
  const [isActive, setIsActive] = useState(true);
  const [discountTiers, setDiscountTiers] = useState<DiscountTier[]>([
    { minDays: 0, discountPercentage: "", flatDiscount: "" }
  ]);
  const router = useRouter();

  useEffect(() => {
    if (props.data) {
      const nameEl = document.getElementById("name") as HTMLInputElement;
      nameEl.value = props.data.name;
      setIsActive(props.data.isActive);
      
      if (props.data.values.length > 0) {
        setDiscountTiers(
          props.data.values.map((value: DiscountPlanValue) => ({
            minDays: value.minDays,
            discountPercentage: value.discountPercentage || "",
            flatDiscount: value.flatDiscount?.toString() || "",
          }))
        );
      }
    }
  }, [props.data]);

  const handleSubmit = (formData: FormData) => {
    // Add isActive to formData
    formData.append("isActive", isActive.toString());

    // Add discount tiers to formData
    discountTiers.forEach((tier) => {
      formData.append("minDays", tier.minDays.toString());
      formData.append("discountPercentage", tier.discountPercentage);
      formData.append("flatDiscount", tier.flatDiscount);
    });

    startTransition(() => {
      let promise: Promise<string>;

      if (props.data) {
        const editDiscountPlanWithId = editDiscountPlan.bind(null, props.data.id);
        promise = parseServerActionResult(editDiscountPlanWithId(formData));
      } else {
        promise = parseServerActionResult(createDiscountPlan(formData));
      }

      toast.promise(promise, {
        loading: "Saving Discount Plan...",
        success: (data) => {
          if (!props.data) {
            router.push("/admin/discount-plans");
          }
          return data;
        },
        error: (err) => (err as Error).message,
      });
    });
  };

  const addDiscountTier = () => {
    setDiscountTiers([
      ...discountTiers,
      { minDays: 0, discountPercentage: "", flatDiscount: "" }
    ]);
  };

  const removeDiscountTier = (index: number) => {
    setDiscountTiers(discountTiers.filter((_, i) => i !== index));
  };

  const updateDiscountTier = (index: number, field: keyof DiscountTier, value: string | number) => {
    const updatedTiers = [...discountTiers];
    updatedTiers[index] = { ...updatedTiers[index], [field]: value };
    setDiscountTiers(updatedTiers);
  };

  return (
    <form
      action={handleSubmit}
      className="w-full flex flex-col gap-4"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <div className="mb-2 block">
            <Label htmlFor="name">Plan Name</Label>
          </div>
          <TextInput
            id="name"
            name="name"
            type="text"
            placeholder="Enter plan name"
            required
          />
        </div>

        <div>
          <div className="mb-2 block">
            <Label htmlFor="isActive">Status</Label>
          </div>
          <Select
            id="isActive"
            value={isActive.toString()}
            onChange={(e) => setIsActive(e.target.value === "true")}
          >
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </Select>
        </div>
      </div>

      <div>
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <Label className="text-base font-semibold">Discount Tiers</Label>
          <Button
            type="button"
            size="sm"
            onClick={addDiscountTier}
            className="flex items-center justify-center gap-2 w-full sm:w-auto"
          >
            <HiPlus size={16} />
            <span className="hidden sm:inline">Add Tier</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>

        <div className="space-y-4">
          {discountTiers.map((tier, index) => (
            <div key={index} className="rounded-lg border border-gray-200 p-3 sm:p-4 bg-white dark:bg-gray-800 dark:border-gray-600">
              <div className="mb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Tier {index + 1}
                </span>
                {discountTiers.length > 1 && (
                  <Button
                    type="button"
                    size="sm"
                    color="failure"
                    onClick={() => removeDiscountTier(index)}
                    className="w-full sm:w-auto"
                  >
                    <HiTrash size={16} className="sm:mr-2" />
                    <span className="hidden sm:inline">Remove</span>
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                <div>
                  <Label htmlFor={`minDays-${index}`} className="text-sm">
                    Minimum Days
                  </Label>
                  <TextInput
                    id={`minDays-${index}`}
                    type="number"
                    value={tier.minDays}
                    onChange={(e) => updateDiscountTier(index, "minDays", parseInt(e.target.value) || 0)}
                    placeholder="0"
                    min="0"
                    required
                    sizing="sm"
                  />
                </div>

                <div>
                  <Label htmlFor={`discountPercentage-${index}`} className="text-sm">
                    Discount %
                  </Label>
                  <TextInput
                    id={`discountPercentage-${index}`}
                    type="number"
                    value={tier.discountPercentage}
                    onChange={(e) => updateDiscountTier(index, "discountPercentage", e.target.value)}
                    placeholder="0.00"
                    min="0"
                    max="100"
                    step="0.01"
                    sizing="sm"
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-1">
                  <Label htmlFor={`flatDiscount-${index}`} className="text-sm">
                    Flat Discount
                  </Label>
                  <TextInput
                    id={`flatDiscount-${index}`}
                    type="number"
                    value={tier.flatDiscount}
                    onChange={(e) => updateDiscountTier(index, "flatDiscount", e.target.value)}
                    placeholder="0"
                    min="0"
                    sizing="sm"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <MyButton type="submit" loading={loading} className="w-full sm:w-auto">
          {props.data ? "Update Plan" : "Create Plan"}
        </MyButton>
      </div>
    </form>
  );
}