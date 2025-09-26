"use client";

import { createFAQ, editFAQ } from "@/actions/faqActions";
import MyButton from "@/components/MyButton";
import { FAQ } from "@/utils/types";
import { parseServerActionResult } from "@/utils/utils";
import { Label, TextInput, Textarea } from "flowbite-react";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import toast from "react-hot-toast";

interface FAQEditorProps {
  data?: FAQ;
  category: string;
}

export default function FAQEditor(props: FAQEditorProps) {
  const [loading, startTransition] = useTransition();
  const router = useRouter();

  const handleSubmit = (formData: FormData) => {
    // Add category to form data
    formData.set("category", props.category);
    
    startTransition(() => {
      let promise: Promise<string>;

      if (props.data) {
        const editFAQWithId = editFAQ.bind(null, props.data.id);
        promise = parseServerActionResult(editFAQWithId(formData));
      } else {
        promise = parseServerActionResult(createFAQ(formData));
      }

      toast.promise(promise, {
        loading: "Saving FAQ...",
        success: (data) => {
          if (!props.data) {
            router.push(`/admin/instafarm/faqs/${props.category}`);
          }
          return data;
        },
        error: (err) => (err as Error).message,
      });
    });
  };

  useEffect(() => {
    if (props.data) {
      const questionEl = document.getElementById("question") as HTMLInputElement;
      const answerEl = document.getElementById("answer") as HTMLTextAreaElement;
      
      if (questionEl) questionEl.value = props.data.question;
      if (answerEl) answerEl.value = props.data.answer;
    }
  }, [props.data]);

  return (
    <form
      action={handleSubmit}
      className="mx-auto flex w-full max-w-2xl flex-col gap-4"
    >
      <div>
        <div className="mb-2 block">
          <Label htmlFor="question">Question *</Label>
        </div>
        <TextInput
          id="question"
          name="question"
          type="text"
          placeholder="Enter question"
          required
        />
      </div>
      
      <div>
        <div className="mb-2 block">
          <Label htmlFor="answer">Answer *</Label>
        </div>
        <Textarea
          id="answer"
          name="answer"
          placeholder="Enter answer"
          required
          rows={4}
        />
      </div>
      
      <MyButton type="submit" loading={loading}>
        Submit
      </MyButton>
    </form>
  );
}