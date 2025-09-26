"use client";

import MyButton from "@/components/MyButton";
import { parseServerActionResult } from "@/utils/utils";
import { Label, TextInput } from "flowbite-react";
import { useEffect, useTransition } from "react";
import { createAmenity, editAmenity } from "@/actions/amenityActions";
import toast from "react-hot-toast";
import { Amenity } from "@/utils/types";
import { useRouter } from "next/navigation";

interface AmenityEditorProps {
  data?: Amenity;
}

export default function AmenityEditor(props: AmenityEditorProps) {
  const [loading, startTransition] = useTransition();
  const router = useRouter();

  const handleSubmit = (formData: FormData) => {
    startTransition(() => {
      let promise: Promise<string>;

      if (props.data) {
        const editAmenityWithId = editAmenity.bind(null, props.data.id);
        promise = parseServerActionResult(editAmenityWithId(formData));
      } else {
        promise = parseServerActionResult(createAmenity(formData));
      }

      toast.promise(promise, {
        loading: "Saving Amenity...",
        success: (data) => {
          if (!props.data) {
            router.push("/admin/amenities");
          }
          return data;
        },
        error: (err) => (err as Error).message,
      });
    });
  };

  useEffect(() => {
    if (props.data) {
      const el = document.getElementById("amenity") as HTMLInputElement;
      el.value = props.data.name;
    }
  }, [props.data]);

  return (
    <form
      action={handleSubmit}
      className="w-full max-w-lg mx-auto"
    >
      <div className="mb-6">
        <div className="mb-2 block">
          <Label htmlFor="amenity">Amenity Name</Label>
        </div>
        <TextInput
          id="amenity"
          name="amenity"
          type="text"
          placeholder="Enter Amenity"
          required
          className="w-full"
        />
      </div>
      
      <div className="flex justify-center">
        <MyButton type="submit" loading={loading}>
          Submit
        </MyButton>
      </div>
    </form>
  );
}