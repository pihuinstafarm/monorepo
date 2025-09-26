import Pagination from "@/components/Pagination";
import { parseLimitOffset } from "@/utils/server-utils";
import { ServerPageProps } from "@/utils/types";
import { db } from "@repo/db/db";
import { desc } from "@repo/db/drizzle-orm";
import { adminFields } from "@repo/db/fields";
import { admins } from "@repo/db/schema";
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
import DeleteAdminButton from "./DeleteAdminButton";

export default async function Page({ searchParams }: ServerPageProps) {
  const { limit, offset } = parseLimitOffset(await searchParams);

  const data = await db
    .select(adminFields)
    .from(admins)
    .orderBy(desc(admins.createdAt))
    .limit(limit)
    .offset(offset)
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="space-between flex w-full flex-col">
          <div className="flex w-full flex-row items-center justify-between gap-2">
            <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
              Admins
            </h5>
            <Link href="/admin/admins/create" className="cursor-pointer">
            <Button>New</Button>
          </Link>
          </div>
            
          <div className="flex flex-col sm:flex-row">
            <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
              <BreadcrumbItem href="/">Home</BreadcrumbItem>
              <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
              <BreadcrumbItem href="#">Admins</BreadcrumbItem>
            </Breadcrumb>
          </div>
          
        </div>

        {/* Responsive table container with proper overflow handling */}
        <div className="w-full overflow-hidden rounded-xl bg-slate-100 p-3 sm:p-5 dark:bg-gray-900">
          <div className="overflow-x-auto">
            <Table className="min-w-full">
              <TableHead>
                <TableRow>
                  <TableHeadCell className="whitespace-nowrap">S. No.</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Name</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Email</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Phone Number</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Actions</TableHeadCell>
                </TableRow>
              </TableHead>
              <TableBody className="divide-y">
                {data.map((admin, index) => (
                  <TableRow
                    className="bg-white dark:border-gray-700 dark:bg-gray-800"
                    key={admin.id}
                  >
                    <TableCell className="whitespace-nowrap">{index + 1}</TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white min-w-0">
                      <div className="truncate max-w-[150px] sm:max-w-none">
                        {admin.firstName} {admin.lastName}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white min-w-0">
                      <div className="truncate max-w-[200px] sm:max-w-none">
                        {admin.email}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white">
                      {admin.phoneNumber}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-row items-center gap-3">
                        <a href={`/admin/admins/${admin.id}`} className="w-fit">
                          <div className="rounded-md bg-blue-600 p-1 hover:bg-blue-700 transition-colors">
                            <HiPencil size={20} className="text-white" />
                          </div>
                        </a>
                        <DeleteAdminButton id={admin.id} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
        <Pagination />
      </Card>
    </div>
  );
}