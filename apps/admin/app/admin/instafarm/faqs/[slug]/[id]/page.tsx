import { Breadcrumb, BreadcrumbItem, Card } from "flowbite-react";
import { ServerPageProps } from "@/utils/types";
import { db } from "@repo/db/db";
import { faqs } from "@repo/db/schema";
import { eq } from "@repo/db/drizzle-orm";
import FAQEditor from "./FAQEditor";
import { notFound } from "next/navigation";

export default async function Page({ params }: ServerPageProps) {
  const { slug, id } = await params;
  const category = Array.isArray(slug) ? slug[0] : slug;
  
  // Handle undefined category
  if (!category) {
    notFound();
  }
  
  const categoryTitle = category.charAt(0).toUpperCase() + category.slice(1);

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
    .from(faqs)
    .where(eq(faqs.id, idString))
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
            FAQs - {categoryTitle}
          </h5>

          <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
            <BreadcrumbItem href="/">Home</BreadcrumbItem>
            <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
            <BreadcrumbItem href={`/admin/instafarm/faqs/${category}`}>
              FAQs - {categoryTitle}
            </BreadcrumbItem>
            <BreadcrumbItem href="#">Edit</BreadcrumbItem>
          </Breadcrumb>
        </div>

        <div className="mx-auto flex w-[900px] flex-col gap-5 overflow-x-auto rounded-xl bg-slate-100 p-5 dark:bg-gray-900">
          <h6 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">
            Edit FAQ
          </h6>
          <FAQEditor data={data[0]} category={category} />
        </div>
      </Card>
    </div>
  );
}