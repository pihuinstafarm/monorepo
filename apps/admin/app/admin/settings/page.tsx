import {
  Breadcrumb,
  BreadcrumbItem,
  Card,
} from "flowbite-react";
import { getSiteSettings } from "@/actions/settingsActions";
import SettingsForm from "./SettingsForm";

// Force dynamic rendering - this prevents prerendering
export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const existingSettings = await getSiteSettings();
  const settingsValue = existingSettings?.value as any || {};

  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="flex w-full flex-col gap-4">
          <div className="flex w-full flex-row gap-2 items-center justify-between">
            <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
              Settings
            </h5>
          </div>
          <div className="flex flex-col sm:flex-row">
            <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
              <BreadcrumbItem href="/">Home</BreadcrumbItem>
              <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
              <BreadcrumbItem href="#">Settings</BreadcrumbItem>
            </Breadcrumb>
          </div>
        </div>

        {/* Settings Form */}
        <div className="w-full rounded-xl bg-slate-100 p-3 sm:p-5 dark:bg-gray-900">
          <div className="mb-6">
            <h6 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Site Settings
            </h6>
            <SettingsForm
              initialSettings={settingsValue}
              instafarmWatermarkUrl={existingSettings?.instafarmWatermarkUrl}
              listingWatermarkUrl={existingSettings?.listingWatermarkUrl}
            />
          </div>
        </div>
      </Card>
    </div>
  );
}