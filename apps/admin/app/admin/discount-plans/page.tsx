import Pagination from "@/components/Pagination";
import { parseLimitOffset } from "@/utils/server-utils";
import { ServerPageProps } from "@/utils/types";
import { db } from "@repo/db/db";
import { desc } from "@repo/db/drizzle-orm";
import { discountPlanFields } from "@repo/db/fields";
import { discountPlans } from "@repo/db/schema";
import {
  Badge,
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
import DeleteDiscountPlanButton from "./DeleteDiscountPlanButton";

export default async function Page({ searchParams }: ServerPageProps) {
  const { limit, offset } = parseLimitOffset(await searchParams);

  const data = await db
    .select(discountPlanFields)
    .from(discountPlans)
    .orderBy(desc(discountPlans.createdAt))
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
              Discount Plans
            </h5>
            <Link href="/admin/discount-plans/create" className="cursor-pointer">
              <Button size="sm" className="sm:size-md">
                <span className="hidden sm:inline">New Plan</span>
                <span className="sm:hidden">New</span>
              </Button>
            </Link>
            
          </div>
          
          <div className="flex flex-col sm:flex-row">
            <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
              <BreadcrumbItem href="/">Home</BreadcrumbItem>
              <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
              <BreadcrumbItem href="#">Discount Plans</BreadcrumbItem>
            </Breadcrumb>
          </div>
        </div>

        <div className="w-full rounded-xl bg-slate-100 p-3 sm:p-5 dark:bg-gray-900">
          <div className="overflow-x-auto">
            <Table className="min-w-full">
              <TableHead>
                <TableRow>
                  <TableHeadCell className="whitespace-nowrap">S. No.</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Plan Name</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Status</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Actions</TableHeadCell>
                </TableRow>
              </TableHead>
              <TableBody className="divide-y">
                {data.map(({ id, name, isActive }, index) => (
                  <TableRow
                    className="bg-white dark:border-gray-700 dark:bg-gray-800"
                    key={id}
                  >
                    <TableCell className="whitespace-nowrap">{index + 1}</TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white min-w-[150px]">
                      {name}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <Badge color={isActive ? "success" : "failure"}>
                        {isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <div className="flex flex-row items-center gap-2">
                        <a href={`/admin/discount-plans/${id}`} className="w-fit">
                          <div className="rounded-md bg-blue-600 p-1.5 hover:bg-blue-700 transition-colors">
                            <HiPencil size={16} className="text-white" />
                          </div>
                        </a>
                        <DeleteDiscountPlanButton id={id} />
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