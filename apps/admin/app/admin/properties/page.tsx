import ClipboardPasteIcon from "@/components/ClipboardPasteIcon";
import Pagination from "@/components/Pagination";
import Searchbar from "@/components/Searchbar";
import { parseFilterParams, parseLimitOffset } from "@/utils/server-utils";
import { ServerPageProps } from "@/utils/types";
import { db } from "@repo/db/db";
import { desc, eq, like, sql } from "@repo/db/drizzle-orm";
import { areas, cities, properties, states } from "@repo/db/schema";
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
import DeletePropertyButton from "./DeletePropertyButton";

const searchbarKeys = ["Property Name", "Property Code"];

const propertyListFields = {
  properties: {
    id: properties.id,
    propertyName: properties.propertyName,
    propertyCode: properties.propertyCode,
    createdAt: properties.createdAt,
  },
  areas: {
    area: areas.area,
  },
  cities: {
    city: cities.city,
  },
  states: {
    state: states.state,
  },
};

export default async function Page({ searchParams }: ServerPageProps) {
  const { limit, offset } = parseLimitOffset(await searchParams);
  const filterParams = parseFilterParams(await searchParams);
  const params = await searchParams;
  
  // Handle areaId parameter - ensure it's a string
  const areaId = Array.isArray(params.areaId) ? params.areaId[0] : params.areaId;
  
  console.log(limit, offset);

  // Build base query
  const baseQuery = db
    .select(propertyListFields)
    .from(properties)
    .leftJoin(areas, eq(properties.areaId, areas.id))
    .leftJoin(cities, eq(properties.cityId, cities.id))
    .leftJoin(states, eq(properties.stateId, states.id))
    .$dynamic();

  let finalQuery = baseQuery;

  // Apply area filter if areaId is provided
  if (areaId) {
    finalQuery = finalQuery.where(eq(properties.areaId, areaId));
  }

  // Apply search filters
  if (filterParams) {
    if (filterParams.searchKey === "Property Name") {
      finalQuery = finalQuery.where(
        like(
          sql`LOWER(${properties.propertyName})`,
          `${filterParams.searchValue.toLowerCase()}%`,
        ),
      );
    } else if (filterParams.searchKey === "Property Code") {
      finalQuery = finalQuery.where(
        like(
          sql`LOWER(${properties.propertyCode})`,
          `${filterParams.searchValue.toLowerCase()}%`,
        ),
      );
    }
  }

  const data = await finalQuery
    .orderBy(desc(properties.createdAt))
    .limit(limit)
    .offset(offset)
    .catch((err: any) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="space-between flex w-full flex-row items-center">
          <div className="flex w-full flex-col gap-2">
            <div className="flex flex-row justify-between">
              <div>
                <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
                  Properties
                </h5>
              </div>
              <div>
                <Link href="/admin/properties/create" className="cursor-pointer">
                  <Button>New</Button>
                </Link>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row justify-end gap-3 sm:gap-5">
              <div className="flex-1">
                <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
                  <BreadcrumbItem href="/">Home</BreadcrumbItem>
                  <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
                  <BreadcrumbItem href="#">Properties</BreadcrumbItem>
                </Breadcrumb>
              </div>
              <div className="flex-1 shrink-0">
                <Searchbar
                  searchKeys={searchbarKeys}
                  defaultSearchKey={filterParams?.searchKey || "Property Name"}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full overflow-x-auto rounded-xl bg-slate-100 p-5 dark:bg-gray-900">
          <Table>
            <TableHead>
              <TableRow>
                <TableHeadCell>Reference ID</TableHeadCell>
                <TableHeadCell>Property Name</TableHeadCell>
                <TableHeadCell>Property Code</TableHeadCell>
                <TableHeadCell>Location</TableHeadCell>
                <TableHeadCell>Actions</TableHeadCell>
                <TableHeadCell>People</TableHeadCell>
              </TableRow>
            </TableHead>
            <TableBody className="divide-y">
              {data.map((property: any) => (
                <TableRow
                  className="bg-white dark:border-gray-700 dark:bg-gray-800"
                  key={property.properties.id}
                >
                  <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white">
                    <div>
                      <div className={"flex items-center gap-3"}>
                        <div>
                          {property.properties.id.substring(0, 15)}
                          {property.properties.id.length > 15 && "..."}
                        </div>
                        <ClipboardPasteIcon text={property.properties.id} />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white">
                    <Link
                      href={`/admin/properties/${property.properties.id}`}
                      className="text-blue-200 hover:text-blue-400 hover:underline cursor-pointer"
                    >
                      {property.properties.propertyName}
                    </Link>
                  </TableCell>
                  <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white">
                    {property.properties.propertyCode}
                  </TableCell>
                  <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white">
                    {property.cities?.city && `${property.cities.city}, `}
                    {property.states?.state}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-row items-center gap-3">
                      <Link href={`/admin/properties/${property.properties.id}`} className="w-fit">
                        <div className="rounded-md bg-blue-600 p-1">
                          <HiPencil size={20} className="text-white" />
                        </div>
                      </Link>
                      <DeletePropertyButton id={property.properties.id} />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-row items-center gap-3">
                      <Link
                        href={`/admin/properties/${property.properties.id}/owners`}
                        className="w-fit"
                      >
                        <div className="rounded-md bg-blue-600 p-2 text-white">
                          Owners
                        </div>
                      </Link>
                      <Link
                        href={`/admin/properties/${property.properties.id}/managers`}
                        className="w-fit"
                      >
                        <div className="rounded-md bg-blue-600 p-2 text-white">
                          Managers
                        </div>
                      </Link>
                      <Link
                        href={`/admin/properties/${property.properties.id}/caretakers`}
                        className="w-fit"
                      >
                        <div className="rounded-md bg-blue-600 p-2 text-white">
                          Caretakers
                        </div>
                      </Link>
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