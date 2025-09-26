import { Breadcrumb, BreadcrumbItem, Card } from "flowbite-react";
import { ServerPageProps } from "@/utils/types";
import { db } from "@repo/db/db";
import { cmsFields } from "@repo/db/fields";
import { cms } from "@repo/db/schema";
import { eq } from "@repo/db/drizzle-orm";
import CmsEditor from "./CmsEditor";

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
    .select(cmsFields)
    .from(cms)
    .where(eq(cms.id, idString))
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
            CMS Content
          </h5>
                   
          <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
            <BreadcrumbItem href="/">Home</BreadcrumbItem>
            <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
            <BreadcrumbItem href="/admin/instafarm/instafarms-settings">Instafarm Settings</BreadcrumbItem>
            <BreadcrumbItem href="#">Edit CMS</BreadcrumbItem>
          </Breadcrumb>
        </div>

        <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 overflow-x-auto rounded-xl bg-slate-100 p-5 dark:bg-gray-900">
          <h6 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">
            Edit CMS Content
          </h6>
          <CmsEditor data={data[0]} />
        </div>
      </Card>
    </div>
  );
}