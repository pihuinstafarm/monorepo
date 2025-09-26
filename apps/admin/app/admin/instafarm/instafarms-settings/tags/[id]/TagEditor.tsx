"use client";

import { createTag, editTag } from "@/actions/instafarm-settingsActions";
import MyButton from "@/components/MyButton";
import { Tag } from "@/utils/types";
import { parseServerActionResult } from "@/utils/utils";
import { Label, TextInput } from "flowbite-react";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import toast from "react-hot-toast";

interface TagEditorProps {
  data?: Tag;
}

export default function TagEditor(props: TagEditorProps) {
  const [loading, startTransition] = useTransition();
  const router = useRouter();

  const handleSubmit = (formData: FormData) => {
    startTransition(() => {
      let promise: Promise<string>;

      if (props.data) {
        const editTagWithId = editTag.bind(null, props.data.id);
        promise = parseServerActionResult(editTagWithId(formData));
      } else {
        promise = parseServerActionResult(createTag(formData));
      }

      toast.promise(promise, {
        loading: "Saving Tag...",
        success: (data) => {
          if (!props.data) {
            router.push("/admin/instafarm/instafarms-settings");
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
      const colorEl = document.getElementById("color") as HTMLInputElement;

      if (nameEl) nameEl.value = props.data.name || "";
      if (colorEl) colorEl.value = props.data.color || "";
    }
  }, [props.data]);

  return (
    <form
      action={handleSubmit}
      className="mx-auto flex w-full max-w-md flex-col gap-4"
    >
      <div>
        <div className="mb-2 block">
          <Label htmlFor="name">Name</Label>
        </div>
        <TextInput
          id="name"
          name="name"
          type="text"
          placeholder="Enter tag name"
          required
        />
      </div>

      <div>
        <div className="mb-2 block">
          <Label htmlFor="color">Color</Label>
        </div>
        <div className="flex gap-2">
          <TextInput
            id="color"
            name="color"
            type="color"
            className="w-16"
            placeholder="#000000"
          />
          <TextInput
            type="text"
            placeholder="Or enter hex color (e.g., #ff0000)"
            className="flex-1"
            onChange={(e) => {
              const colorInput = document.getElementById("color") as HTMLInputElement;
              if (colorInput && e.target.value.match(/^#[0-9A-F]{6}$/i)) {
                colorInput.value = e.target.value;
              }
            }}
          />
        </div>
      </div>

      <MyButton type="submit" loading={loading}>
        Submit
      </MyButton>
    </form>
  );
}