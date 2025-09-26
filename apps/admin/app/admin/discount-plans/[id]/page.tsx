import { Breadcrumb, BreadcrumbItem, Card } from "flowbite-react";
import { ServerPageProps } from "@/utils/types";
import { db } from "@repo/db/db";
import { discountPlanFields, discountPlanValueFields } from "@repo/db/fields";
import { discountPlans, discountPlansValues } from "@repo/db/schema";
import { eq } from "@repo/db/drizzle-orm";
import DiscountPlanEditor from "./DiscountPlanEditor";

export default async function Page({ params }: ServerPageProps) {
  const { id } = await params;

  let idString = "";
  if (id === undefined) {
    idString = "";
  } else if (typeof id === "string") {
    idString = id;
  } else {
    idString = id[0];
  }

  const planData = await db
    .select(discountPlanFields)
    .from(discountPlans)
    .where(eq(discountPlans.id, idString))
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  if (planData.length === 0) {
    throw new Error("Not Found");
  }

  const valuesData = await db
    .select(discountPlanValueFields)
    .from(discountPlansValues)
    .where(eq(discountPlansValues.discountPlanId, idString))
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  const data = {
    ...planData[0],
    values: valuesData,
  };

  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="flex flex-col gap-2">
          <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
            Discount Plans
          </h5>

          <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
            <BreadcrumbItem href="/">Home</BreadcrumbItem>
            <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
            <BreadcrumbItem href="/admin/discount-plans">Discount Plans</BreadcrumbItem>
            <BreadcrumbItem href="#">Edit</BreadcrumbItem>
          </Breadcrumb>
        </div>

        <div className="w-full max-w-4xl mx-auto rounded-xl bg-slate-100 p-3 sm:p-5 dark:bg-gray-900">
          <h6 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white mb-4">
            Edit Discount Plan
          </h6>
          <DiscountPlanEditor data={data} />
        </div>
      </Card>
    </div>
  );
}