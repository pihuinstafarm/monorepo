import { Breadcrumb, BreadcrumbItem, Card } from "flowbite-react";
import { ServerPageProps } from "@/utils/types";
import CollectionEditor from "./CollectionEditor";
import { getCollectionWithProperties } from "@/actions/collectionActions";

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

  const rawData = idString ? await getCollectionWithProperties(idString) : null;

  if (!rawData) {
    throw new Error("Not Found");
  }

  const data = {
    ...rawData,
    createdAt: rawData.createdAt instanceof Date 
      ? rawData.createdAt.toISOString() 
      : rawData.createdAt,
    updatedAt: rawData.updatedAt instanceof Date 
      ? rawData.updatedAt.toISOString() 
      : rawData.updatedAt
  };

  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="flex flex-col gap-2">
          <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
            Collections
          </h5>

          <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
            <BreadcrumbItem href="/">Home</BreadcrumbItem>
            <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
            <BreadcrumbItem href="/admin/instafarm/collection">Collections</BreadcrumbItem>
            <BreadcrumbItem href="#">Edit</BreadcrumbItem>
          </Breadcrumb>
        </div>

        <div className="mx-auto flex w-[900px] flex-col gap-5 overflow-x-auto rounded-xl bg-slate-100 p-5 dark:bg-gray-900">
          <h6 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">
            Edit Collection
          </h6>
          <CollectionEditor data={data} />
        </div>
      </Card>
    </div>
  );
}