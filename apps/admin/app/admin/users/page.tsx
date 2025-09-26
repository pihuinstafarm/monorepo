import Pagination from "@/components/Pagination";
import RoleFilter from "@/components/RoleFilter";
import Searchbar from "@/components/Searchbar";
import { parseFilterParams, parseLimitOffset } from "@/utils/server-utils";
import { ServerPageProps } from "@/utils/types";
import { db } from "@repo/db/db";
import { and, desc, eq, inArray, sql } from "@repo/db/drizzle-orm";
import { userFields } from "@repo/db/fields";
import { caretakersOnProperties, managersOnProperties, ownersOnProperties, users } from "@repo/db/schema";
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
  TableRow
} from "flowbite-react";
import Link from "next/link";
import { HiPencil } from "react-icons/hi";
import DeleteUserButton from "./DeleteAdminButton";

const searchbarKeys = ["Name", "Email"];

export default async function Page({ searchParams }: ServerPageProps) {
  const { limit, offset } = parseLimitOffset(await searchParams);
  const filterParams = parseFilterParams(await searchParams);
  const roleFilterParam = (await searchParams)?.role;
  const roleFilter = Array.isArray(roleFilterParam) ? roleFilterParam[0] : (roleFilterParam || "all");

  const query = db.select(userFields).from(users);

  // Get role user IDs if role filter is applied
  let roleUserIds: string[] | null = null;
  if (roleFilter !== "all") {
    if (roleFilter === "owners") {
      const owners = await db
        .select({ userId: ownersOnProperties.ownerId })
        .from(ownersOnProperties);
      roleUserIds = owners.map(o => o.userId);
    } else if (roleFilter === "managers") {
      const managers = await db
        .select({ userId: managersOnProperties.managerId })
        .from(managersOnProperties);
      roleUserIds = managers.map(m => m.userId);
    } else if (roleFilter === "caretakers") {
      const caretakers = await db
        .select({ userId: caretakersOnProperties.caretakerId })
        .from(caretakersOnProperties);
      roleUserIds = caretakers.map(c => c.userId);
    }
  }

  // Build where conditions array
  const whereConditions = [];

  // Add role filter condition
  if (roleUserIds !== null) {
    if (roleUserIds.length > 0) {
      whereConditions.push(inArray(users.id, roleUserIds));
    } else {
      // If no users found for the role, return empty result
      whereConditions.push(eq(users.id, "00000000-0000-0000-0000-000000000000"));
    }
  }

  // Add search filter condition
  if (filterParams) {
    if (filterParams.searchKey === "Name") {
      whereConditions.push(
        like(
          sql`LOWER(COALESCE(${users.firstName}, '') || ' ' || COALESCE(${users.lastName}, ''))`,
          `${filterParams.searchValue.toLowerCase()}%`,
        )
      );
    } else if (filterParams.searchKey === "Email") {
      whereConditions.push(
        like(users.email, `${filterParams.searchValue}%`)
      );
    }
  }

  // Apply all where conditions and execute query
  const data = await (whereConditions.length > 0 
    ? query.where(
        whereConditions.length === 1 
          ? whereConditions[0] 
          : and(...whereConditions)
      )
    : query)
    .orderBy(desc(users.createdAt))
    .limit(limit)
    .offset(offset)
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  return (
    <div className="flex w-full flex-col">
      <Card className="w-full">
        <div className="space-between flex w-full flex-row items-center">
          <div className="flex w-full flex-col gap-2">
            {/* Top row: Title + New Button */}
            <div className="flex w-full flex-row items-center justify-between">
              <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
                Users
              </h5>
              <Link href="/admin/users/create" className="cursor-pointer">
                <Button>New</Button>
              </Link>
            </div>

            {/* Bottom row: Breadcrumb + RoleFilter + Searchbar */}
            <div className="flex w-full flex-col lg:flex-row justify-between gap-3 pb-3">
              <div className="w-full md:w-1/3 lg:w-2/5">
                <Breadcrumb className="bg-white dark:bg-gray-800">
                  <BreadcrumbItem href="/">Home</BreadcrumbItem>
                  <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
                  <BreadcrumbItem href="#">Users</BreadcrumbItem>
                </Breadcrumb>
              </div>
              <div className="w-auto flex-shrink-0">
                <RoleFilter currentRole={roleFilter} />
              </div>
              <div className="w-auto">
                <Searchbar
                  searchKeys={searchbarKeys}
                  defaultSearchKey={filterParams?.searchKey || "Name"}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="w-full table-auto overflow-x-auto rounded-xl bg-slate-100 p-5 dark:bg-gray-900">
          <Table>
            <TableHead>
              <TableRow>
                <TableHeadCell>S. No.</TableHeadCell>
                <TableHeadCell>Name</TableHeadCell>
                <TableHeadCell>Email</TableHeadCell>
                <TableHeadCell>Phone Number</TableHeadCell>
                <TableHeadCell>Actions</TableHeadCell>
              </TableRow>
            </TableHead>
            <TableBody className="divide-y">
              {data.map((user, index) => (
                <TableRow
                  className="bg-white dark:border-gray-700 dark:bg-gray-800"
                  key={user.id}
                >
                  <TableCell>{offset + index + 1}</TableCell>
                  <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white">
                    {user.firstName} {user.lastName}
                  </TableCell>

                  <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white">
                    {user.email}
                  </TableCell>
                  <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white">
                    {user.mobileNumber}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-row items-center gap-3">
                      <a href={`/admin/users/${user.id}`} className="w-fit">
                        <div className="rounded-md bg-blue-600 p-1">
                          <HiPencil size={20} className="text-white" />
                        </div>
                      </a>
                      <DeleteUserButton id={user.id} />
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