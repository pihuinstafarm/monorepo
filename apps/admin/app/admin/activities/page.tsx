import Pagination from "@/components/Pagination";
import { parseLimitOffset } from "@/utils/server-utils";
import { ServerPageProps } from "@/utils/types";
import { db } from "@repo/db/db";
import { desc } from "@repo/db/drizzle-orm";
import { activityFields } from "@repo/db/fields";
import { activities } from "@repo/db/schema";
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
import { HiPencil } from "react-icons/hi";
import DeleteActivityButton from "./DeleteActivityButton";

export default async function Page({ searchParams }: ServerPageProps) {
  const { limit, offset } = parseLimitOffset(await searchParams);

  const data = await db
    .select(activityFields)
    .from(activities)
    .orderBy(desc(activities.createdAt))
    .limit(limit)
    .offset(offset)
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="flex w-full flex-col gap-4">
          <div className="flex w-full flex-row gap-2 items-center justify-between">
            <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
              Activities
            </h5>
            <Link href="/admin/activities/create" className="cursor-pointer">
              <Button size="sm" className="w-full sm:w-auto">New</Button>
            </Link>
            </div>
            <div className="flex flex-col sm:flex-row">

              <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
                <BreadcrumbItem href="/">Home</BreadcrumbItem>
                <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
                <BreadcrumbItem href="#">Activities</BreadcrumbItem>
              </Breadcrumb>
            </div>
        </div>

        {/* Responsive table container */}
        <div className="w-full overflow-x-auto rounded-xl bg-slate-100 p-3 sm:p-5 dark:bg-gray-900">
          <div className="min-w-full">
            <Table className="min-w-full">
              <TableHead>
                <TableRow>
                  <TableHeadCell className="min-w-[60px]">S. No.</TableHeadCell>
                  <TableHeadCell className="min-w-[200px]">Activity</TableHeadCell>
                  <TableHeadCell className="min-w-[120px]">Actions</TableHeadCell>
                </TableRow>
              </TableHead>
              <TableBody className="divide-y">
                {data.map(({ id, name }, index) => (
                  <TableRow
                    className="bg-white dark:border-gray-700 dark:bg-gray-800"
                    key={id}
                  >
                    <TableCell className="whitespace-nowrap">{index + 1}</TableCell>
                    <TableCell className="font-medium text-gray-900 dark:text-white">
                      <div className="max-w-[200px] truncate sm:max-w-none">
                        {name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-row items-center gap-2 sm:gap-3">
                        <a href={`/admin/activities/${id}`} className="w-fit">
                          <div className="rounded-md bg-blue-600 p-1 sm:p-2">
                            <HiPencil size={16} className="text-white sm:text-[20px]" />
                          </div>
                        </a>
                        <DeleteActivityButton id={id} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
        
        <div className="mt-4">
          <Pagination />
        </div>
      </Card>
    </div>
  );
}