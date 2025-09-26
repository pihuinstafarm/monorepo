import Pagination from "@/components/Pagination";
import { parseLimitOffset } from "@/utils/server-utils";
import { ServerPageProps } from "@/utils/types";
import { db } from "@repo/db/db";
import { desc } from "@repo/db/drizzle-orm";
import { collectionFields } from "@repo/db/fields";
import { collections } from "@repo/db/schema";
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
import DeleteCollectionButton from "./DeleteCollectionButton";

export default async function Page({ searchParams }: ServerPageProps) {
  const { limit, offset } = parseLimitOffset(await searchParams);

  const data = await db
    .select({
      ...collectionFields,
      logo: collections.logo
    })
    .from(collections)
    .orderBy(desc(collections.createdAt))
    .limit(limit)
    .offset(offset)
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="flex flex-col gap-4">
          <div className="flex w-full flex-row gap-2 items-center justify-between">
            <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
              Collections
            </h5>

            <Link href="/admin/instafarm/collection/create" className="cursor-pointer">
              <Button>New</Button>
            </Link>


          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
                <BreadcrumbItem href="/">Home</BreadcrumbItem>
                <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
                <BreadcrumbItem href="#">Collections</BreadcrumbItem>
              </Breadcrumb>
            </div>
          </div>
        </div>

        <div className="w-full overflow-x-auto rounded-xl bg-slate-100 p-5 dark:bg-gray-900">
          <Table>
            <TableHead>
              <TableRow>
                <TableHeadCell>S. No.</TableHeadCell>
                <TableHeadCell>Logo</TableHeadCell>
                <TableHeadCell>Collection</TableHeadCell>
                <TableHeadCell>Slug</TableHeadCell>
                <TableHeadCell>Active</TableHeadCell>
                <TableHeadCell>Weight</TableHeadCell>
                <TableHeadCell>Actions</TableHeadCell>
              </TableRow>
            </TableHead>
            <TableBody className="divide-y">
              {data.map(({ id, name, slug, isActive, weight, logo }, index) => (
                <TableRow
                  className="bg-white dark:border-gray-700 dark:bg-gray-800"
                  key={id}
                >
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>
                    {logo ? (
                      <img
                        src={logo}
                        alt={`${name} logo`}
                        className="w-10 h-10 object-cover rounded-lg border border-gray-200"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center">
                        <span className="text-gray-400 text-xs">No Image</span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white">
                    <Link
                      href={`/admin/instafarm/collection/${id}`}
                      className="text-blue-200 hover:text-blue-400 hover:underline cursor-pointer"
                    >
                      {name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-gray-500 dark:text-gray-400">
                    {slug || '-'}
                  </TableCell>
                  <TableCell>
                    <span className="px-2 py-1 rounded-full text-xs">
                      {isActive ? 'Active' : 'Inactive'}
                    </span>
                  </TableCell>
                  <TableCell className="text-gray-500 dark:text-gray-400">
                    {weight}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-row items-center gap-3">
                      <a href={`/admin/instafarm/collection/${id}`} className="w-fit">
                        <div className="rounded-md bg-blue-600 p-1">
                          <HiPencil size={20} className="text-white" />
                        </div>
                      </a>
                      <DeleteCollectionButton id={id} />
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