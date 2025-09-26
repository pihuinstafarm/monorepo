"use client";

import { createCancellationPlan, editCancellationPlan } from "@/actions/cancellationPlanActions";
import MyButton from "@/components/MyButton";
import { CancellationPlanWithPercentages } from "@/utils/types";
import { parseServerActionResult } from "@/utils/utils";
import { Label, TextInput, Select, Button } from "flowbite-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import toast from "react-hot-toast";
import { HiPlus, HiTrash } from "react-icons/hi";

interface CancellationPlanEditorProps {
  data?: CancellationPlanWithPercentages;
}

interface CancellationTier {
  percentage: string;
  days: number;
  lessThan: boolean;
}

export default function CancellationPlanEditor(props: CancellationPlanEditorProps) {
  const [loading, startTransition] = useTransition();
  const [isActive, setIsActive] = useState(true);
  const [cancellationTiers, setCancellationTiers] = useState<CancellationTier[]>([
    { percentage: "", days: 0, lessThan: true }
  ]);
  const router = useRouter();

  useEffect(() => {
    if (props.data) {
      const nameEl = document.getElementById("name") as HTMLInputElement;
      nameEl.value = props.data.name;
      setIsActive(props.data.isActive ?? true);
      
      if (props.data.percentages.length > 0) {
        setCancellationTiers(
          props.data.percentages.map((percentage) => ({
            percentage: percentage.percentage,
            days: percentage.days,
            lessThan: percentage.lessThan ?? true,
          }))
        );
      }
    }
  }, [props.data]);

  const handleSubmit = (formData: FormData) => {
    // Add isActive to formData
    formData.append("isActive", isActive.toString());

    // Add cancellation tiers to formData
    cancellationTiers.forEach((tier) => {
      formData.append("percentage", tier.percentage);
      formData.append("days", tier.days.toString());
      formData.append("lessThan", tier.lessThan.toString());
    });

    startTransition(() => {
      let promise: Promise<string>;

      if (props.data) {
        const editCancellationPlanWithId = editCancellationPlan.bind(null, props.data.id);
        promise = parseServerActionResult(editCancellationPlanWithId(formData));
      } else {
        promise = parseServerActionResult(createCancellationPlan(formData));
      }

      toast.promise(promise, {
        loading: "Saving Cancellation Plan...",
        success: (data) => {
          if (!props.data) {
            router.push("/admin/cancellation-plans");
          }
          return data;
        },
        error: (err) => (err as Error).message,
      });
    });
  };

  const addCancellationTier = () => {
    setCancellationTiers([
      ...cancellationTiers,
      { percentage: "", days: 0, lessThan: true }
    ]);
  };

  const removeCancellationTier = (index: number) => {
    setCancellationTiers(cancellationTiers.filter((_, i) => i !== index));
  };

  const updateCancellationTier = (index: number, field: keyof CancellationTier, value: string | number | boolean) => {
    const updatedTiers = [...cancellationTiers];
    updatedTiers[index] = { ...updatedTiers[index], [field]: value };
    setCancellationTiers(updatedTiers);
  };

  return (
    <form
      action={handleSubmit}
      className="mx-auto flex w-full max-w-2xl flex-col gap-4"
    >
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

      <div>
        <div className="mb-2 flex items-center justify-between">
          <Label>Cancellation Tiers</Label>
          <Button
            type="button"
            size="sm"
            onClick={addCancellationTier}
            className="flex items-center gap-2"
          >
            <HiPlus size={16} />
            Add Tier
          </Button>
        </div>

        {cancellationTiers.map((tier, index) => (
          <div key={index} className="mb-4 rounded-lg border border-gray-200 p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">
                Tier {index + 1}
              </span>
              {cancellationTiers.length > 1 && (
                <Button
                  type="button"
                  size="sm"
                  color="failure"
                  onClick={() => removeCancellationTier(index)}
                >
                  <HiTrash size={16} />
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <Label htmlFor={`percentage-${index}`}>Refund Percentage</Label>
                <TextInput
                  id={`percentage-${index}`}
                  type="number"
                  value={tier.percentage}
                  onChange={(e) => updateCancellationTier(index, "percentage", e.target.value)}
                  placeholder="0.00"
                  min="0"
                  max="100"
                  step="0.01"
                  required
                />
              </div>

              <div>
                <Label htmlFor={`days-${index}`}>Days</Label>
                <TextInput
                  id={`days-${index}`}
                  type="number"
                  value={tier.days}
                  onChange={(e) => updateCancellationTier(index, "days", parseInt(e.target.value) || 0)}
                  placeholder="0"
                  min="0"
                  required
                />
              </div>

              <div>
                <Label htmlFor={`lessThan-${index}`}>Condition</Label>
                <Select
                  id={`lessThan-${index}`}
                  value={tier.lessThan.toString()}
                  onChange={(e) => updateCancellationTier(index, "lessThan", e.target.value === "true")}
                >
                  <option value="true">Less than</option>
                  <option value="false">Greater than or equal</option>
                </Select>
              </div>
            </div>

            <div className="mt-2 text-sm text-gray-600">
              {tier.percentage}% refund if cancelled {tier.lessThan ? "less than" : "greater than or equal to"} {tier.days} days before check-in
            </div>
          </div>
        ))}
      </div>

      <MyButton type="submit" loading={loading}>
        Submit
      </MyButton>
    </form>
  );
}