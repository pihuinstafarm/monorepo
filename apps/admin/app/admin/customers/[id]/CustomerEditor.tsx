"use client";

import { createCustomer, editCustomer } from "@/actions/customerActions";
import MyButton from "@/components/MyButton";
import { CustomerData } from "@/utils/types";
import { parseServerActionResult } from "@/utils/utils";
import { Datepicker, Label, Select, TextInput } from "flowbite-react";
import { DateTime } from "luxon";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import toast from "react-hot-toast";

interface CustomerEditorProps {
  data?: CustomerData;
}

export default function CustomerEditor(props: CustomerEditorProps) {
  const [loading, startTransition] = useTransition();
  const router = useRouter();
  const [dob, setDob] = useState<Date | null>(new Date());

  const handleSubmit = () => {
    const formEl = document.getElementById(
      "customerForm",
    ) as HTMLFormElement | null;
    if (!formEl) {
      return toast.error("Error");
    }
    const formData = new FormData(formEl);
    const dobDt = dob && DateTime.fromJSDate(dob);
    if (dobDt?.isValid) {
      formData.set("dob", dobDt.toSQLDate());
    } else {
      formData.delete("dob");
    }
    startTransition(() => {
      let promise: Promise<string>;

      if (props.data) {
        const editCustomerWithId = editCustomer.bind(null, props.data.id);
        promise = parseServerActionResult(editCustomerWithId(formData));
      } else {
        promise = parseServerActionResult(createCustomer(formData));
      }

      toast.promise(promise, {
        loading: "Saving Customer data...",
        success: (data) => {
          if (!props.data) {
            router.push("/admin/customers");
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
      el.value = props.data.email || "";
      el = document.getElementById("mobileNumber") as HTMLInputElement;
      el.value = props.data.mobileNumber || "";
      console.log(props.data.dob);
      if (props.data.dob) {
        setDob(DateTime.fromSQL(props.data.dob).toJSDate());
      }

      const selectEl = document.getElementById("gender") as HTMLSelectElement;
      selectEl.value = props.data.gender || "";
    }
  }, [props.data]);

  return (
    <form className="w-full max-w-4xl mx-auto" id="customerForm">
      {/* First Row - First Name and Last Name */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <div className="mb-2 block">
            <Label htmlFor="firstName">Customer First Name</Label>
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
            <Label htmlFor="lastName">Customer Last Name</Label>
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

      {/* Second Row - Email and Gender */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <div className="mb-2 block">
            <Label htmlFor="email">Customer Email</Label>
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
            <Label htmlFor="gender">Customer Gender</Label>
          </div>
          <Select id="gender" name="gender" required className="w-full">
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </Select>
        </div>
      </div>

      {/* Third Row - Mobile Number and Date of Birth */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <div className="mb-2 block">
            <Label htmlFor="mobileNumber">Customer Mobile Number</Label>
          </div>
          <TextInput
            id="mobileNumber"
            name="mobileNumber"
            type="tel"
            placeholder="Enter Mobile Number"
            className="w-full"
          />
        </div>
        <div className="relative z-50 overflow-y-visible">
          <div className="mb-2 block">
            <Label htmlFor="dob">Customer Date of Birth</Label>
          </div>
          <Datepicker
            id="dob"
            name="dob"
            value={dob}
            onChange={setDob}
            className="relative z-50 w-full"
            required
          />
        </div>
      </div>

      {/* Submit Button - Centered */}
      <div className="flex justify-center">
        <MyButton loading={loading} onClick={handleSubmit}>
          Submit
        </MyButton>
      </div>
    </form>
  );
}