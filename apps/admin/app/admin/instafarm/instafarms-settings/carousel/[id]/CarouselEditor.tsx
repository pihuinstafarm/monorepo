"use client";

import { createCarousel, editCarousel } from "@/actions/instafarm-settingsActions";
import MyButton from "@/components/MyButton";
import { Carousel } from "@/utils/types";
import { parseServerActionResult } from "@/utils/utils";
import { Label, TextInput } from "flowbite-react";
import { useRouter } from "next/navigation";
import { useEffect, useTransition, useState } from "react";
import toast from "react-hot-toast";
import { X } from "lucide-react";

interface CarouselEditorProps {
  data?: Carousel;
}

export default function CarouselEditor(props: CarouselEditorProps) {
  const [loading, startTransition] = useTransition();
  const [desktopPreview, setDesktopPreview] = useState<string | null>(null);
  const [mobilePreview, setMobilePreview] = useState<string | null>(null);
  const [desktopFile, setDesktopFile] = useState<File | null>(null);
  const [mobileFile, setMobileFile] = useState<File | null>(null);
  const router = useRouter();

  const handleSubmit = (formData: FormData) => {
    startTransition(() => {
      // Add files to form data
      if (desktopFile) {
        formData.set("desktopBanner", desktopFile);
      }
      if (mobileFile) {
        formData.set("mobileBanner", mobileFile);
      }

      let promise: Promise<string>;

      if (props.data) {
        const editCarouselWithId = editCarousel.bind(null, props.data.id);
        promise = parseServerActionResult(editCarouselWithId(formData));
      } else {
        promise = parseServerActionResult(createCarousel(formData));
      }

      toast.promise(promise, {
        loading: "Saving Carousel Item...",
        success: (data: string) => {
          if (!props.data) {
            router.push("/admin/instafarm/instafarms-settings");
          }
          return data || "Success";
        },
        error: (err: Error) => err.message,
      });
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'desktop' | 'mobile') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        if (type === 'desktop') {
          setDesktopPreview(result);
          setDesktopFile(file);
        } else {
          setMobilePreview(result);
          setMobileFile(file);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (type: 'desktop' | 'mobile') => {
    if (type === 'desktop') {
      setDesktopPreview(null);
      setDesktopFile(null);
    } else {
      setMobilePreview(null);
      setMobileFile(null);
    }
  };

  useEffect(() => {
    if (props.data) {
      const headingEl = document.getElementById("heading") as HTMLInputElement;
      const subHeadingEl = document.getElementById("subHeading") as HTMLInputElement;
      const weightEl = document.getElementById("weight") as HTMLInputElement;
      const slugEl = document.getElementById("slug") as HTMLInputElement;

      if (headingEl) headingEl.value = props.data.heading || "";
      if (subHeadingEl) subHeadingEl.value = props.data.subHeading || "";
      if (weightEl) weightEl.value = props.data.weight?.toString() || "0";
      if (slugEl) slugEl.value = props.data.slug || "";
      
      // Set existing image previews
      if (props.data.desktopBannerUrl) setDesktopPreview(props.data.desktopBannerUrl);
      if (props.data.mobileBannerUrl) setMobilePreview(props.data.mobileBannerUrl);
    }
  }, [props.data]);

  const ImageUploadArea = ({ 
    type, 
    preview, 
    onImageChange, 
    onRemove, 
    label,
    dimensions 
  }: {
    type: 'desktop' | 'mobile';
    preview: string | null;
    onImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onRemove: () => void;
    label: string;
    dimensions: string;
  }) => (
    <div className="space-y-2">
      <div>
        <Label className="text-sm font-medium text-gray-700">
          {label} <span className="text-red-500">*</span>
        </Label>
        <p className="text-xs text-gray-500 mt-1">(max size {dimensions})</p>
      </div>
      
      <div className="space-y-3">
        {preview && (
          <div className="relative">
            <img 
              src={preview} 
              alt={`${label} preview`} 
              className="w-full max-w-sm h-40 object-cover rounded-md border border-gray-300"
            />
            <button
              type="button"
              onClick={onRemove}
              className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 shadow-lg"
            >
              <X size={14} />
            </button>
          </div>
        )}
        
        <div className="flex items-center gap-3">
          <label
            htmlFor={`${type}Banner`}
            className="cursor-pointer bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
          >
            {preview ? 'Change Image' : 'Choose Image'}
          </label>
          {preview && (
            <button
              type="button"
              onClick={onRemove}
              className="text-red-500 hover:text-red-700 text-sm font-medium"
            >
              Remove
            </button>
          )}
        </div>
      </div>
      
      <input
        id={`${type}Banner`}
        name={`${type}Banner`}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onImageChange}
      />
    </div>
  );

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      const formData = new FormData(e.currentTarget);
      handleSubmit(formData);
    }}>
      <div className="grid grid-cols-1 gap-6">
        
        {/* Desktop Banner Upload */}
        <ImageUploadArea
          type="desktop"
          preview={desktopPreview}
          onImageChange={(e) => handleImageChange(e, 'desktop')}
          onRemove={() => removeImage('desktop')}
          label="Desktop Banner Image"
          dimensions="1400×1050"
        />

        {/* Mobile Banner Upload */}
        <ImageUploadArea
          type="mobile"
          preview={mobilePreview}
          onImageChange={(e) => handleImageChange(e, 'mobile')}
          onRemove={() => removeImage('mobile')}
          label="Mobile Banner Image"
          dimensions="400×375"
        />

        <div>
          <Label htmlFor="heading">Heading</Label>
          <TextInput id="heading" name="heading" required />
        </div>

        <div>
          <Label htmlFor="subHeading">Sub Heading</Label>
          <TextInput id="subHeading" name="subHeading" />
        </div>

        <div>
          <Label htmlFor="weight">Weight</Label>
          <TextInput id="weight" name="weight" type="number" defaultValue="0" />
        </div>

        <div>
          <Label htmlFor="slug">Slug</Label>
          <TextInput id="slug" name="slug" />
        </div>

        <MyButton type="submit" disabled={loading}>
          Submit
        </MyButton>
      </div>
    </form>
  );
}