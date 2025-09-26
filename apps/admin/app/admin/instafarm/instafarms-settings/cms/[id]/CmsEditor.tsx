"use client";

import { createCms, editCms } from "@/actions/instafarm-settingsActions";
import MyButton from "@/components/MyButton";
import { CMS } from "@/utils/types";
import { parseServerActionResult } from "@/utils/utils";
import { Label, TextInput, Textarea, Checkbox } from "flowbite-react";
import { useRouter } from "next/navigation";
import { useTransition, useState } from "react";
import toast from "react-hot-toast";
import { HiAdjustments, HiClipboardList } from "react-icons/hi";

interface CmsEditorProps {
  data?: CMS;
}

export default function CmsEditor(props: CmsEditorProps) {
  const [loading, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<'content' | 'seo'>('content');
  const router = useRouter();

  // State to manage form data
  const [formData, setFormData] = useState({
    title: props.data?.title || "",
    heading: props.data?.heading || "",
    subHeading: props.data?.subHeading || "",
    content: props.data?.content || "",
    isActive: props.data?.isActive || false,
    metaTitle: props.data?.meta?.metaTitle || "",
    metaDescription: props.data?.meta?.metaDescription || "",
    metaUrl: props.data?.meta?.metaUrl || "",
    metaImage: props.data?.meta?.metaImage || "",
  });

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (formDataObj: FormData) => {
    // Add current state values to formData
    formDataObj.set('title', formData.title);
    formDataObj.set('heading', formData.heading);
    formDataObj.set('subHeading', formData.subHeading);
    formDataObj.set('content', formData.content);
    formDataObj.set('isActive', formData.isActive.toString());
    formDataObj.set('metaTitle', formData.metaTitle);
    formDataObj.set('metaDescription', formData.metaDescription);
    formDataObj.set('metaUrl', formData.metaUrl);
    formDataObj.set('metaImage', formData.metaImage);

    startTransition(() => {
      let promise: Promise<string>;

      if (props.data) {
        const editCmsWithId = editCms.bind(null, props.data.id);
        promise = parseServerActionResult(editCmsWithId(formDataObj));
      } else {
        promise = parseServerActionResult(createCms(formDataObj));
      }

      toast.promise(promise, {
        loading: "Saving CMS Content...",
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

  return (
    <form
      action={handleSubmit}
      className="mx-auto flex w-full max-w-4xl flex-col gap-4"
    >
      {/* Custom Tab Navigation */}
      <div className="flex space-x-1 border-b border-gray-200 dark:border-gray-700">
        <button
          type="button"
          onClick={() => setActiveTab('content')}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 ${
            activeTab === 'content'
              ? 'border-blue-500 text-blue-600 bg-gray-50 dark:bg-gray-800 dark:text-blue-500'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
          }`}
        >
          <HiClipboardList className="h-4 w-4" />
          Content
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('seo')}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 ${
            activeTab === 'seo'
              ? 'border-blue-500 text-blue-600 bg-gray-50 dark:bg-gray-800 dark:text-blue-500'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
          }`}
        >
          <HiAdjustments className="h-4 w-4" />
          SEO Metadata
        </button>
      </div>

      {/* Tab Content */}
      <div className="py-4">
        {activeTab === 'content' && (
          <div className="flex flex-col gap-4">
            <div>
              <div className="mb-2 block">
                <Label htmlFor="title">Title</Label>
              </div>
              <TextInput
                id="title"
                name="title"
                type="text"
                placeholder="Enter title"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                required
              />
            </div>

            <div>
              <div className="mb-2 block">
                <Label htmlFor="heading">Heading</Label>
              </div>
              <TextInput
                id="heading"
                name="heading"
                type="text"
                placeholder="Enter heading"
                value={formData.heading}
                onChange={(e) => handleInputChange('heading', e.target.value)}
                required
              />
            </div>

            <div>
              <div className="mb-2 block">
                <Label htmlFor="subHeading">Sub Heading</Label>
              </div>
              <TextInput
                id="subHeading"
                name="subHeading"
                type="text"
                placeholder="Enter sub heading"
                value={formData.subHeading}
                onChange={(e) => handleInputChange('subHeading', e.target.value)}
              />
            </div>

            <div>
              <div className="mb-2 block">
                <Label htmlFor="content">Content</Label>
              </div>
              <Textarea
                id="content"
                name="content"
                placeholder="Enter content"
                rows={4}
                value={formData.content}
                onChange={(e) => handleInputChange('content', e.target.value)}
                required
              />
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="isActive"
                name="isActive"
                checked={formData.isActive}
                onChange={(e) => handleInputChange('isActive', e.target.checked)}
              />
              <Label htmlFor="isActive">Is Active</Label>
            </div>
          </div>
        )}

        {activeTab === 'seo' && (
          <div className="flex flex-col gap-4">
            <div>
              <div className="mb-2 block">
                <Label htmlFor="metaTitle">Meta Title</Label>
              </div>
              <TextInput
                id="metaTitle"
                name="metaTitle"
                type="text"
                placeholder="Enter meta title for SEO"
                value={formData.metaTitle}
                onChange={(e) => handleInputChange('metaTitle', e.target.value)}
              />
            </div>

            <div>
              <div className="mb-2 block">
                <Label htmlFor="metaUrl">Meta URL</Label>
              </div>
              <TextInput
                id="metaUrl"
                name="metaUrl"
                type="text"
                placeholder="Enter canonical URL"
                value={formData.metaUrl}
                onChange={(e) => handleInputChange('metaUrl', e.target.value)}
              />
            </div>

            <div>
              <div className="mb-2 block">
                <Label htmlFor="metaDescription">Meta Description</Label>
              </div>
              <Textarea
                id="metaDescription"
                name="metaDescription"
                placeholder="Enter meta description for SEO (recommended: 150-160 characters)"
                rows={3}
                value={formData.metaDescription}
                onChange={(e) => handleInputChange('metaDescription', e.target.value)}
              />
            </div>

            <div>
              <div className="mb-2 block">
                <Label htmlFor="metaImage">Meta Image URL</Label>
              </div>
              <TextInput
                id="metaImage"
                name="metaImage"
                type="text"
                placeholder="Enter meta image URL for social sharing"
                value={formData.metaImage}
                onChange={(e) => handleInputChange('metaImage', e.target.value)}
              />
            </div>
          </div>
        )}
      </div>

      <div className="mt-4">
        <MyButton type="submit" loading={loading}>
          Submit
        </MyButton>
      </div>
    </form>
  );
}