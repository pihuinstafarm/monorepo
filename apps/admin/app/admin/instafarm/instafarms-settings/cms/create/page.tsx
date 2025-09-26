import { Breadcrumb, BreadcrumbItem, Card } from "flowbite-react";
import CmsEditor from "../[id]/CmsEditor";

export default async function Page() {
  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="flex flex-col gap-2">
          <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
            CMS Content
          </h5>
                   
          <Breadcrumb className="bg-gray-50 pb-3 dark:bg-gray-800">
            <BreadcrumbItem href="/">Home</BreadcrumbItem>
            <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
            <BreadcrumbItem href="/admin/instafarm/instafarms-settings">Instafarm Settings</BreadcrumbItem>
            <BreadcrumbItem href="#">Create CMS</BreadcrumbItem>
          </Breadcrumb>
        </div>

        <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 overflow-x-auto rounded-xl bg-slate-100 p-5 dark:bg-gray-900">
          <h6 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">
            Create New CMS Content
          </h6>
          <CmsEditor />
        </div>
      </Card>
    </div>
  );
}