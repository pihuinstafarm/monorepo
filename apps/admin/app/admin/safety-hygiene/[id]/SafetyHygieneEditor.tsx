"use client";

import MyButton from "@/components/MyButton";
import { parseServerActionResult } from "@/utils/utils";
import { Label, TextInput } from "flowbite-react";
import { useEffect, useTransition } from "react";
import { createSafetyHygiene, editSafetyHygiene } from "@/actions/safety-hygieneActions";
import toast from "react-hot-toast";
import { SafetyHygiene } from "@/utils/types";
import { useRouter } from "next/navigation";

interface SafetyHygieneEditorProps {
  data?: SafetyHygiene;
}

export default function SafetyHygieneEditor(props: SafetyHygieneEditorProps) {
  const [loading, startTransition] = useTransition();
  const router = useRouter();

  const handleSubmit = (formData: FormData) => {
    startTransition(() => {
      let promise: Promise<string>;

      if (props.data) {
        const editSafetyHygieneWithId = editSafetyHygiene.bind(null, props.data.id);
        promise = parseServerActionResult(editSafetyHygieneWithId(formData));
      } else {
        promise = parseServerActionResult(createSafetyHygiene(formData));
      }

      toast.promise(promise, {
        loading: "Saving Safety & Hygiene...",
        success: (data) => {
          if (!props.data) {
            router.push("/admin/safety-hygiene");
          }
          return data;
        },
        error: (err) => (err as Error).message,
      });
    });
  };

  useEffect(() => {
    if (props.data) {
      const nameEl = document.getElementById("name") as HTMLInputElement;
      const iconEl = document.getElementById("icon") as HTMLInputElement;
      nameEl.value = props.data.name;
      if (props.data.icon) {
        iconEl.value = props.data.icon;
      }
    }
  }, [props.data]);

  return (
    <form action={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Safety & Hygiene Name</Label>
        <TextInput
          id="name"
          name="name"
          placeholder="Enter safety & hygiene name"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="icon">Icon (Optional)</Label>
        <TextInput
          id="icon"
          name="icon"
          placeholder="Enter icon name"
        />
      </div>
      <div>
        <MyButton type="submit" loading={loading}>
          Submit
        </MyButton>
      </div>
    </form>
  );
}