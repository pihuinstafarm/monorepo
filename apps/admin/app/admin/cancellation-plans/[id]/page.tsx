import { Breadcrumb, BreadcrumbItem, Card } from "flowbite-react";
import { ServerPageProps } from "@/utils/types";
import { db } from "@repo/db/db";
import { cancellationPlanFields, cancellationPercentageFields } from "@repo/db/fields";
import { cancellationPlans, cancellationPercentages } from "@repo/db/schema";
import { eq } from "@repo/db/drizzle-orm";
import CancellationPlanEditor from "./CancellationPlanEditor";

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
    .select(cancellationPlanFields)
    .from(cancellationPlans)
    .where(eq(cancellationPlans.id, idString))
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  if (planData.length === 0) {
    throw new Error("Not Found");
  }

  const percentagesData = await db
    .select(cancellationPercentageFields)
    .from(cancellationPercentages)
    .where(eq(cancellationPercentages.cancellationPlanId, idString))
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  const data = {
    ...planData[0],
    percentages: percentagesData,
  };

  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="flex flex-col gap-2">
          <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
            Cancellation Plans
          </h5>

          <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
            <BreadcrumbItem href="/">Home</BreadcrumbItem>
            <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
            <BreadcrumbItem href="/admin/cancellation-plans">Cancellation Plans</BreadcrumbItem>
            <BreadcrumbItem href="#">Edit</BreadcrumbItem>
          </Breadcrumb>
        </div>

        <div className="mx-auto flex w-[900px] flex-col gap-5 overflow-x-auto rounded-xl bg-slate-100 p-5 dark:bg-gray-900">
          <h6 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">
            Edit Cancellation Plan
          </h6>
          <CancellationPlanEditor data={data} />
        </div>
      </Card>
    </div>
  );
}