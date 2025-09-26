import Pagination from "@/components/Pagination";
import Searchbar from "@/components/Searchbar";
import { parseFilterParams, parseLimitOffset } from "@/utils/server-utils";
import { ServerPageProps } from "@/utils/types";
import { db } from "@repo/db/db";
import { desc, sql } from "@repo/db/drizzle-orm";
import { customerFields } from "@repo/db/fields";
import { customers } from "@repo/db/schema";
import { like } from "drizzle-orm/pg-core/expressions";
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
import { DateTime } from "luxon";
import Link from "next/link";
import { HiPencil } from "react-icons/hi";
import DeleteCustomerButton from "./DeleteCustomerButton";

const searchbarKeys = ["Name", "Email", "Mobile"];

export default async function Page({ searchParams }: ServerPageProps) {
  const { limit, offset } = parseLimitOffset(await searchParams);
  const filterParams = parseFilterParams(await searchParams);

  const query = db.select(customerFields).from(customers);

  let queryWithFilter;
  if (filterParams) {
    if (filterParams.searchKey === "Name") {
      queryWithFilter = query.where(
        like(
          sql`LOWER(COALESCE(${customers.firstName}, '') || ' ' || COALESCE(${customers.lastName}, ''))`,
          `${filterParams.searchValue.toLowerCase()}%`,
        ),
      );
    } else if (filterParams.searchKey === "Email") {
      queryWithFilter = query.where(
        like(customers.email, `${filterParams.searchValue}%`),
      );
    } else if (filterParams.searchKey === "Mobile") {
      queryWithFilter = query.where(
        like(customers.mobileNumber, `${filterParams.searchValue}%`),
      );
    }
  }

  const data = await (queryWithFilter ? queryWithFilter : query)
    .orderBy(desc(customers.createdAt))
    .limit(limit)
    .offset(offset)
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="space-between flex w-full flex-row items-center">
          <div className="flex w-full flex-col gap-2">
            <div className="flex flex-row justify-between items-center">
              <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
                Customers
              </h5>
              <Link href="/admin/customers/create" className="cursor-pointer">
                <Button>New</Button>
              </Link>
            </div>
            <div className="flex flex-col sm:flex-row justify-end gap-3 sm:gap-5">
              <div className="flex-1">
                <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
                  <BreadcrumbItem href="/">Home</BreadcrumbItem>
                  <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
                  <BreadcrumbItem href="#">Customers</BreadcrumbItem>
                </Breadcrumb>
              </div>
              <div className="flex-1">
                <Searchbar
                  searchKeys={searchbarKeys}
                  defaultSearchKey={filterParams?.searchKey || "Name"}
                />
              </div>
            </div>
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
                  <TableHeadCell className="whitespace-nowrap">Mobile Number</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Gender</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Age</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Actions</TableHeadCell>
                </TableRow>
              </TableHead>
              <TableBody className="divide-y">
                {data.map((user, index) => (
                  <TableRow
                    className="bg-white dark:border-gray-700 dark:bg-gray-800"
                    key={user.id}
                  >
                    <TableCell className="whitespace-nowrap">{offset + index + 1}</TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white min-w-0">
                      <div className="truncate max-w-[120px] sm:max-w-none">
                        <Link
                          href={`/admin/customers/${user.id}`}
                          className="text-blue-200 hover:text-blue-400 hover:underline"
                        >
                          {user.firstName} {user.lastName}
                        </Link>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white min-w-0">
                      <div className="truncate max-w-[140px] sm:max-w-none">
                        {user.email}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white min-w-0">
                      <div className="truncate max-w-[100px] sm:max-w-none">
                        {user.mobileNumber}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white">
                      {user.gender}
                    </TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white">
                      {user.dob && (
                        <div>
                          {Math.floor(
                            DateTime.now().diff(
                              DateTime.fromSQL(user.dob),
                              "years",
                            ).years,
                          )}
                          {" years"}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-row items-center gap-3">
                        <a href={`/admin/customers/${user.id}`} className="w-fit">
                          <div className="rounded-md bg-blue-600 p-1 hover:bg-blue-700 transition-colors">
                            <HiPencil size={20} className="text-white" />
                          </div>
                        </a>
                        <DeleteCustomerButton id={user.id} />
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