import Pagination from "@/components/Pagination";
import { parseLimitOffset } from "@/utils/server-utils";
import { ServerPageProps } from "@/utils/types";
import { db } from "@repo/db/db";
import { desc, eq } from "@repo/db/drizzle-orm";
import { faqFields } from "@repo/db/fields";
import { faqs } from "@repo/db/schema";
import {
  Breadcrumb,
  BreadcrumbItem,
  Button,
  Card,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeadCell,
  TableRow,
} from "flowbite-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HiPencil } from "react-icons/hi";
import DeleteFAQButton from "./DeleteFAQButton";

export default async function Page({ searchParams, params }: ServerPageProps) {
  const { limit, offset } = parseLimitOffset(await searchParams);
  const { slug } = await params;
  
  // Convert slug to category (locations -> locations, collections -> collections)
  const category = Array.isArray(slug) ? slug[0] : slug;
  
  // Handle undefined category
  if (!category) {
    notFound();
  }
  
  const data = await db
    .select(faqFields)
    .from(faqs)
    .where(eq(faqs.category, category))
    .orderBy(desc(faqs.createdAt))
    .limit(limit)
    .offset(offset)
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  const categoryTitle = category.charAt(0).toUpperCase() + category.slice(1);

  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="space-between flex w-full flex-col gap-4">
          <div className="space-between flex w-full flex-row gap-2 items-center justify-between">
            <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
              Manage FAQs
            </h5>
            <Link href={`/admin/instafarm/faqs/${category}/create`} className="cursor-pointer">
              <Button>Add</Button>
            </Link>
          </div>
          <p className="text-sm text-gray-600">FAQs for {categoryTitle}</p>
          <div className="flex flex-col sm:flex-row">
            

            <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
              <BreadcrumbItem href="/">Home</BreadcrumbItem>
              <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
              <BreadcrumbItem href="#">FAQs - {categoryTitle}</BreadcrumbItem>
            </Breadcrumb>
          </div>
          
        </div>

        <div className="w-full overflow-x-auto rounded-xl bg-slate-100 p-5 dark:bg-gray-900">
          <Table>
            <TableHead>
              <TableRow>
                <TableHeadCell>#</TableHeadCell>
                <TableHeadCell>Question</TableHeadCell>
                <TableHeadCell>Answer</TableHeadCell>
                <TableHeadCell>Actions</TableHeadCell>
              </TableRow>
            </TableHead>
            <TableBody className="divide-y">
              {data.map(({ id, question, answer }, index) => (
                <TableRow
                  className="bg-white dark:border-gray-700 dark:bg-gray-800"
                  key={id}
                >
                  <TableCell>{index + 1}</TableCell>
                  <TableCell className="font-medium text-gray-900 dark:text-white max-w-xs">
                    <div className="truncate" title={question}>
                      {question}
                    </div>
                  </TableCell>
                  <TableCell className="max-w-md">
                    <div className="truncate text-sm text-gray-600" title={answer}>
                      {answer}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-row items-center gap-3">
                      <Link href={`/admin/instafarm/faqs/${category}/${id}`} className="w-fit">
                        <div className="rounded-md bg-blue-600 p-1">
                          <HiPencil size={20} className="text-white" />
                        </div>
                      </Link>
                      <DeleteFAQButton id={id} category={category} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <Pagination />
      </Card>
    </div>
  );
}