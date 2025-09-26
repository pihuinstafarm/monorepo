import Pagination from "@/components/Pagination";
import { parseLimitOffset } from "@/utils/server-utils";
import { ServerPageProps } from "@/utils/types";
import { db } from "@repo/db/db";
import { desc, eq } from "@repo/db/drizzle-orm";
import { cityFields } from "@repo/db/fields";
import { cities, states } from "@repo/db/schema";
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
import DeleteCityButton from "./DeleteCityButton";

export default async function Page({ searchParams }: ServerPageProps) {
  const { limit, offset } = parseLimitOffset(await searchParams);
  const params = await searchParams;
  
  // Handle stateId parameter - ensure it's a string
  const stateId = Array.isArray(params.stateId) ? params.stateId[0] : params.stateId;

  // Build query with conditional where clause
  const query = db
    .select(cityFields)
    .from(cities)
    .leftJoin(states, eq(cities.stateId, states.id))
    .$dynamic();

  // Add state filter if stateId is provided
  const finalQuery = stateId 
    ? query.where(eq(cities.stateId, stateId))
    : query;

  const data = await finalQuery
    .orderBy(desc(cities.createdAt))
    .limit(limit)
    .offset(offset)
    .catch((err: any) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="space-between flex w-full flex-col gap-4">
          <div className="space-between flex w-full flex-row gap-2 items-center justify-between">
            <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
              Cities
            </h5>

            <Link href="/admin/cities/create" className="cursor-pointer">
              <Button>New</Button>
            </Link>
          </div>
          <div className="flex flex-col sm:flex-row">
            <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
              <BreadcrumbItem href="/">Home</BreadcrumbItem>
              <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
              <BreadcrumbItem href="/admin/cities">Cities</BreadcrumbItem>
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
                  <TableHeadCell className="whitespace-nowrap">City</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">State</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Actions</TableHeadCell>
                </TableRow>
              </TableHead>
              <TableBody className="divide-y">
                {data.map(({ id, state, city }, index) => (
                  <TableRow
                    className="bg-white dark:border-gray-700 dark:bg-gray-800"
                    key={id}
                  >
                    <TableCell className="whitespace-nowrap">{index + 1}</TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white min-w-0">
                      <div className="truncate max-w-[120px] sm:max-w-none">
                        <Link
                          href={`/admin/areas?cityId=${id}`}
                          className="text-blue-200 hover:text-blue-400 hover:underline cursor-pointer"
                        >
                          {city}
                        </Link>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white min-w-0">
                      <div className="truncate max-w-[120px] sm:max-w-none">
                        {state && state.state}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-row items-center gap-3">
                        <a href={`/admin/cities/${id}`} className="w-fit">
                          <div className="rounded-md bg-blue-600 p-1 hover:bg-blue-700 transition-colors">
                            <HiPencil size={20} className="text-white" />
                          </div>
                        </a>
                        <DeleteCityButton id={id} />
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