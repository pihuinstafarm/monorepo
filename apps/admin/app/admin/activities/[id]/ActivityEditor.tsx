"use client";

import { createActivity, editActivity } from "@/actions/activityActions";
import MyButton from "@/components/MyButton";
import { Activity } from "@/utils/types";
import { parseServerActionResult } from "@/utils/utils";
import { Label, TextInput } from "flowbite-react";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import toast from "react-hot-toast";

interface ActivityEditorProps {
  data?: Activity;
}

export default function ActivityEditor(props: ActivityEditorProps) {
  const [loading, startTransition] = useTransition();
  const router = useRouter();

  const handleSubmit = (formData: FormData) => {
    startTransition(() => {
      let promise: Promise<string>;

      if (props.data) {
        const editActivityWithId = editActivity.bind(null, props.data.id);
        promise = parseServerActionResult(editActivityWithId(formData));
      } else {
        promise = parseServerActionResult(createActivity(formData));
      }

      toast.promise(promise, {
        loading: "Saving Activity...",
        success: (data) => {
          if (!props.data) {
            router.push("/admin/activities");
          }
          return data;
        },
        error: (err) => (err as Error).message,
      });
    });
  };

  useEffect(() => {
    if (props.data) {
      const el = document.getElementById("activity") as HTMLInputElement;
      el.value = props.data.name;
    }
  }, [props.data]);

  return (
    <div className="w-full">
      <form
        action={handleSubmit}
        className="mx-auto flex w-full max-w-md flex-col gap-4"
      >
        <div className="w-full">
          <div className="mb-2 block">
            <Label htmlFor="activity" className="text-sm font-medium">
              Activity Name
            </Label>
          </div>
          <TextInput
            id="activity"
            name="activity"
            type="text"
            placeholder="Enter activity"
            required
            className="w-full"
          />
        </div>
        
        <div className="flex justify-end">
          <MyButton type="submit" loading={loading} className="w-full sm:w-auto">
            Submit
          </MyButton>
        </div>
      </form>
    </div>
  );
}