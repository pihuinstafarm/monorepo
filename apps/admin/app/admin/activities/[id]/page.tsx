import { Breadcrumb, BreadcrumbItem, Card } from "flowbite-react";
import { ServerPageProps } from "@/utils/types";
import { db } from "@repo/db/db";
import { activities } from "@repo/db/schema";
import { eq } from "@repo/db/drizzle-orm";
import ActivityEditor from "./ActivityEditor";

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
  
  const data = await db
    .select()
    .from(activities)
    .where(eq(activities.id, idString))
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  if (data.length === 0) {
    throw new Error("Not Found");
  }

  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="flex flex-col gap-2">
          <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
            Activities
          </h5>

          <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
            <BreadcrumbItem href="/">Home</BreadcrumbItem>
            <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
            <BreadcrumbItem href="/admin/activities">Activities</BreadcrumbItem>
            <BreadcrumbItem href="#">Edit</BreadcrumbItem>
          </Breadcrumb>
        </div>

        {/* Content container */}
        <div className="rounded-xl bg-slate-100 p-4 dark:bg-gray-900">
          <div className="mx-auto w-full max-w-md">
            <h6 className="mb-5 text-lg font-bold tracking-tight text-gray-900 dark:text-white">
              Edit Activity
            </h6>
            <ActivityEditor data={data[0]} />
          </div>
        </div>
      </Card>
    </div>
  );
}