"use client";

import { useState, useTransition } from "react";
import { Button, Label, TextInput, Textarea, FileInput, Alert } from "flowbite-react";
import { updateSiteSettings } from "@/actions/settingsActions";

interface SettingsFormProps {
  initialSettings: {
    homePageNumber?: string | null;
    supportNumber?: string | null;
    supportEmail?: string | null;
    whatsappNumber?: string | null;
    centralBookingNumber?: string | null;
    siteTitle?: string | null;
    siteMetaTitle?: string | null;
    siteMetaKeywords?: string | null;
    siteMetaDescription?: string | null;
  };
  instafarmWatermarkUrl?: string | null;
  listingWatermarkUrl?: string | null;
}

export default function SettingsForm({ 
  initialSettings, 
  instafarmWatermarkUrl, 
  listingWatermarkUrl 
}: SettingsFormProps) {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [metaDescription, setMetaDescription] = useState(initialSettings.siteMetaDescription || "");

  const handleSubmit = (formData: FormData) => {
    startTransition(() => {
      // Move the async operation inside but don't await it at the top level
      updateSiteSettings(formData).then((result) => {
        if (result.success) {
          setMessage({ type: "success", text: result.success });
        } else if (result.error) {
          setMessage({ type: "error", text: result.error });
        }

        // Clear message after 5 seconds
        setTimeout(() => setMessage(null), 5000);
      }).catch((error) => {
        setMessage({ type: "error", text: "An unexpected error occurred" });
        setTimeout(() => setMessage(null), 5000);
      });
    });
  };

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMetaDescription(e.target.value);
  };

  const getCharCount = () => metaDescription.length;
  const getWordCount = () => metaDescription.trim().split(/\s+/).filter(word => word.length > 0).length;

  return (
    <form action={handleSubmit} className="space-y-6">
      {message && (
        <Alert color={message.type === "success" ? "success" : "failure"}>
          {message.text}
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Home Page Number */}
        <div>
          <Label htmlFor="homePageNumber" className="mb-2 block">
            Home Page Number*
          </Label>
          <TextInput
            id="homePageNumber"
            name="homePageNumber"
            type="tel"
            defaultValue={initialSettings.homePageNumber || ""}
            placeholder="Enter home page number"
            className="w-full"
          />
        </div>

        {/* Support Number */}
        <div>
          <Label htmlFor="supportNumber" className="mb-2 block">
            Support Number*
          </Label>
          <TextInput
            id="supportNumber"
            name="supportNumber"
            type="tel"
            defaultValue={initialSettings.supportNumber || ""}
            placeholder="Enter support number"
            className="w-full"
          />
        </div>

        {/* Support Email */}
        <div>
          <Label htmlFor="supportEmail" className="mb-2 block">
            Support Email*
          </Label>
          <TextInput
            id="supportEmail"
            name="supportEmail"
            type="email"
            defaultValue={initialSettings.supportEmail || ""}
            placeholder="Enter support email"
            className="w-full"
          />
        </div>

        {/* Whatsapp Number */}
        <div>
          <Label htmlFor="whatsappNumber" className="mb-2 block">
            Whatsapp Number*
          </Label>
          <TextInput
            id="whatsappNumber"
            name="whatsappNumber"
            type="tel"
            defaultValue={initialSettings.whatsappNumber || ""}
            placeholder="Enter whatsapp number"
            className="w-full"
          />
        </div>

        {/* Central Booking Number */}
        <div className="md:col-span-2">
          <Label htmlFor="centralBookingNumber" className="mb-2 block">
            Central Booking Number*
          </Label>
          <TextInput
            id="centralBookingNumber"
            name="centralBookingNumber"
            type="tel"
            defaultValue={initialSettings.centralBookingNumber || ""}
            placeholder="Enter central booking number"
            className="w-full"
          />
        </div>
      </div>

      {/* Site Information */}
      <div className="space-y-4">
        <div>
          <Label htmlFor="siteTitle" className="mb-2 block">
            Site Title*
          </Label>
          <TextInput
            id="siteTitle"
            name="siteTitle"
            type="text"
            defaultValue={initialSettings.siteTitle || ""}
            placeholder="Enter site title"
            className="w-full"
            required
          />
        </div>

        <div>
          <Label htmlFor="siteMetaTitle" className="mb-2 block">
            Site Meta Title*
          </Label>
          <TextInput
            id="siteMetaTitle"
            name="siteMetaTitle"
            type="text"
            defaultValue={initialSettings.siteMetaTitle || ""}
            placeholder="Enter site meta title"
            className="w-full"
          />
        </div>

        <div>
          <Label htmlFor="siteMetaKeywords" className="mb-2 block">
            Site Meta Keywords*
          </Label>
          <TextInput
            id="siteMetaKeywords"
            name="siteMetaKeywords"
            type="text"
            defaultValue={initialSettings.siteMetaKeywords || ""}
            placeholder="Enter site meta keywords"
            className="w-full"
          />
        </div>

        <div>
          <Label htmlFor="siteMetaDescription" className="mb-2 block">
            Site Meta Description*
          </Label>
          <Textarea
            id="siteMetaDescription"
            name="siteMetaDescription"
            value={metaDescription}
            onChange={handleDescriptionChange}
            placeholder="Your one stop destination for anything and everything related to Farmhouses!"
            rows={4}
            className="w-full"
          />
          <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            <span>Chars: {getCharCount()}</span>
            <span className="ml-4">Words: {getWordCount()}</span>
          </div>
        </div>
      </div>

      {/* Watermark Uploads */}
      <div className="space-y-4 border-t pt-6">
        <h6 className="text-lg font-semibold text-gray-900 dark:text-white">
          Watermark Settings
        </h6>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Instafarms Watermark */}
          <div>
            <Label htmlFor="instafarmWatermark" className="mb-2 block">
              Add Instafarms Watermark
            </Label>
            <FileInput
              id="instafarmWatermark"
              name="instafarmWatermark"
              accept="image/*"
              className="w-full"
            />
            {instafarmWatermarkUrl && (
              <div className="mt-2">
                <p className="text-sm text-gray-600 dark:text-gray-400">Current watermark:</p>
                <div className="mt-1 p-2 bg-gray-100 dark:bg-gray-800 rounded">
                  <img 
                    src={instafarmWatermarkUrl} 
                    alt="Instafarm Watermark" 
                    className="h-16 w-auto max-w-full object-contain"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Listing Website Watermark */}
          <div>
            <Label htmlFor="listingWatermark" className="mb-2 block">
              Add Listing Website Watermark
            </Label>
            <FileInput
              id="listingWatermark"
              name="listingWatermark"
              accept="image/*"
              className="w-full"
            />
            {listingWatermarkUrl && (
              <div className="mt-2">
                <p className="text-sm text-gray-600 dark:text-gray-400">Current watermark:</p>
                <div className="mt-1 p-2 bg-gray-100 dark:bg-gray-800 rounded">
                  <img 
                    src={listingWatermarkUrl} 
                    alt="Listing Website Watermark" 
                    className="h-16 w-auto max-w-full object-contain"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end pt-6 border-t">
        <Button
          type="submit"
          disabled={isPending}
          className="w-full sm:w-auto px-8 py-2"
        >
          {isPending ? "Saving..." : "Save"}
        </Button>
      </div>
    </form>
  );
}