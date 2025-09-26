import { Breadcrumb, BreadcrumbItem, Card } from "flowbite-react";
import DiscountPlanEditor from "../[id]/DiscountPlanEditor";

export default async function Page() {
  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="flex flex-col gap-2">
          <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
            Discount Plans
          </h5>

          <Breadcrumb className="bg-gray-50 pb-3 dark:bg-gray-800">
            <BreadcrumbItem href="/">Home</BreadcrumbItem>
            <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
            <BreadcrumbItem href="/admin/discount-plans">Discount Plans</BreadcrumbItem>
            <BreadcrumbItem href="#">Create</BreadcrumbItem>
          </Breadcrumb>
        </div>

        <div className="w-full max-w-4xl mx-auto rounded-xl bg-slate-100 p-3 sm:p-5 dark:bg-gray-900">
          <h6 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white mb-4">
            Create New Discount Plan
          </h6>
          <DiscountPlanEditor />
        </div>
      </Card>
    </div>
  );
}