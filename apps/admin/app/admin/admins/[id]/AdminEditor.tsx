"use client";

import { createAdmin, editAdmin } from "@/actions/adminActions";
import MyButton from "@/components/MyButton";
import { Admin } from "@/utils/types";
import { parseServerActionResult } from "@/utils/utils";
import { Label, TextInput } from "flowbite-react";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import toast from "react-hot-toast";

interface AdminEditorProps {
  data?: Admin;
}

export default function AdminEditor(props: AdminEditorProps) {
  const [loading, startTransition] = useTransition();
  const router = useRouter();

  const handleSubmit = () => {
    const formEl = document.getElementById(
      "adminForm",
    ) as HTMLFormElement | null;
    if (!formEl) {
      return toast.error("Error");
    }
    const formData = new FormData(formEl);
    startTransition(() => {
      let promise: Promise<string>;

      if (props.data) {
        const editAdminWithId = editAdmin.bind(null, props.data.id);
        promise = parseServerActionResult(editAdminWithId(formData));
      } else {
        promise = parseServerActionResult(createAdmin(formData));
      }

      toast.promise(promise, {
        loading: "Saving Admin data...",
        success: (data) => {
          if (!props.data) {
            router.push("/admin/admins");
          }
          return data;
        },
        error: (err) => (err as Error).message,
      });
    });
  };

  useEffect(() => {
    if (props.data) {
      let el = document.getElementById("firstName") as HTMLInputElement;
      el.value = props.data.firstName;
      el = document.getElementById("lastName") as HTMLInputElement;
      el.value = props.data.lastName || "";
      el = document.getElementById("email") as HTMLInputElement;
      el.value = props.data.email;
      el = document.getElementById("phoneNumber") as HTMLInputElement;
      el.value = props.data.phoneNumber || "";
    }
  }, [props.data]);

  return (
    <form
      id="adminForm"
      className="w-full max-w-2xl mx-auto"
    >
      {/* Responsive grid layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <div className="mb-2 block">
            <Label htmlFor="firstName">Admin First Name</Label>
          </div>
          <TextInput
            id="firstName"
            name="firstName"
            type="text"
            placeholder="Enter First Name"
            required
            className="w-full"
          />
        </div>
        
        <div>
          <div className="mb-2 block">
            <Label htmlFor="lastName">Admin Last Name</Label>
          </div>
          <TextInput
            id="lastName"
            name="lastName"
            type="text"
            placeholder="Enter Last Name"
            className="w-full"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <div className="mb-2 block">
            <Label htmlFor="email">Admin Email</Label>
          </div>
          <TextInput
            id="email"
            name="email"
            type="email"
            placeholder="Enter email"
            required
            className="w-full"
          />
        </div>
        
        <div>
          <div className="mb-2 block">
            <Label htmlFor="phoneNumber">Admin Phone Number</Label>
          </div>
          <TextInput
            id="phoneNumber"
            name="phoneNumber"
            type="tel"
            placeholder="Enter Phone Number"
            className="w-full"
          />
        </div>
      </div>

      <div className="flex justify-center">
        <MyButton loading={loading} onClick={handleSubmit}>
          Submit
        </MyButton>
      </div>
    </form>
  );
}