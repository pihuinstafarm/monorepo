import Pagination from "@/components/Pagination";
import { parseLimitOffset } from "@/utils/server-utils";
import { ServerPageProps } from "@/utils/types";
import { db } from "@repo/db/db";
import { desc, eq } from "@repo/db/drizzle-orm";
import { areaFields } from "@repo/db/fields";
import { areas, cities, states } from "@repo/db/schema";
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
import DeleteAreaButton from "./DeleteAreaButton";

export default async function Page({ searchParams }: ServerPageProps) {
  const { limit, offset } = parseLimitOffset(await searchParams);
  const params = await searchParams;
  
  // Handle cityId parameter - ensure it's a string
  const cityId = Array.isArray(params.cityId) ? params.cityId[0] : params.cityId;

  // Build query with conditional where clause
  const query = db
    .select(areaFields)
    .from(areas)
    .leftJoin(cities, eq(areas.cityId, cities.id))
    .leftJoin(states, eq(cities.stateId, states.id))
    .$dynamic();

  // Add city filter if cityId is provided
  const finalQuery = cityId 
    ? query.where(eq(areas.cityId, cityId))
    : query;

  const data = await finalQuery
    .orderBy(desc(areas.createdAt))
    .limit(limit)
    .offset(offset)
    .catch((err: any) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="space-between flex flex-col gap-4">
          <div className="space-between flex w-full flex-row gap-2 items-center justify-between">
            <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
              Areas
            </h5>
            <Link href="/admin/areas/create" className="cursor-pointer">
              <Button>New</Button>
            </Link>
          </div>
          <div className="flex flex-col sm:flex-row">
            <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
              <BreadcrumbItem href="/">Home</BreadcrumbItem>
              <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
              <BreadcrumbItem href="/admin/areas">Areas</BreadcrumbItem>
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
                  <TableHeadCell className="whitespace-nowrap">Area</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">City</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">State</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Actions</TableHeadCell>
                </TableRow>
              </TableHead>
              <TableBody className="divide-y">
                {data.map(({ id, area, state, city }, index) => (
                  <TableRow
                    className="bg-white dark:border-gray-700 dark:bg-gray-800"
                    key={id}
                  >
                    <TableCell className="whitespace-nowrap">{index + 1}</TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white min-w-0">
                      <div className="truncate max-w-[120px] sm:max-w-none">
                        <Link
                          href={`/admin/properties?areaId=${id}`}
                          className="text-blue-200 hover:text-blue-400 hover:underline cursor-pointer"
                        >
                          {area}
                        </Link>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white min-w-0">
                      <div className="truncate max-w-[120px] sm:max-w-none">
                        {city && city.city}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white min-w-0">
                      <div className="truncate max-w-[120px] sm:max-w-none">
                        {state && state.state}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-row items-center gap-3">
                        <a href={`/admin/areas/${id}`} className="w-fit">
                          <div className="rounded-md bg-blue-600 p-1 hover:bg-blue-700 transition-colors">
                            <HiPencil size={20} className="text-white" />
                          </div>
                        </a>
                        <DeleteAreaButton id={id} />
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