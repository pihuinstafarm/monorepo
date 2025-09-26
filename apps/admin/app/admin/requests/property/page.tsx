import Pagination from "@/components/Pagination";
import Searchbar from "@/components/Searchbar";
import { parseFilterParams, parseLimitOffset } from "@/utils/server-utils";
import { ServerPageProps } from "@/utils/types";
import { db } from "@repo/db/db";
import { and, desc, eq, sql } from "@repo/db/drizzle-orm";
import { enquiryFieldsWithProperty } from "@repo/db/fields";
import { enquiries, properties, customers } from "@repo/db/schema";
import { like } from "drizzle-orm/pg-core/expressions";
import {
  Breadcrumb,
  BreadcrumbItem,
  Card,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeadCell,
  TableRow,
} from "flowbite-react";
import Link from "next/link";
import DeleteEnquiryButton from "../enquiries/DeleteEnquiryButton";
import ViewEnquiryButton from "../enquiries/ViewEnquiryButton";

const searchbarKeys = ["Name", "Email", "Subject"];

export default async function Page({ searchParams }: ServerPageProps) {
  const { limit, offset } = parseLimitOffset(await searchParams);
  const filterParams = parseFilterParams(await searchParams);

  // Build where conditions
  const baseCondition = eq(enquiries.enquiryType, "property_enquiry");
  const whereConditions = [baseCondition];

  if (filterParams) {
    if (filterParams.searchKey === "Name") {
      whereConditions.push(
        like(
          sql`LOWER(COALESCE(${enquiries.firstName}, '') || ' ' || COALESCE(${enquiries.lastName}, ''))`,
          `${filterParams.searchValue.toLowerCase()}%`,
        )
      );
    } else if (filterParams.searchKey === "Email") {
      whereConditions.push(
        like(
          sql`LOWER(${enquiries.email})`,
           `${filterParams.searchValue.toLowerCase()}%`)
      );
    } else if (filterParams.searchKey === "Subject") {
      whereConditions.push(
        like(
          sql`LOWER(${enquiries.subject})`,
           `${filterParams.searchValue.toLowerCase()}%`)
      );
    }
  }

  // Build the query with combined where conditions and customer join
  const query = db
    .select({
      ...enquiryFieldsWithProperty,
      customerId: customers.id,
    })
    .from(enquiries)
    .where(whereConditions.length === 1 
          ? whereConditions[0] 
          : and(...whereConditions))
    .leftJoin(properties, eq(enquiries.propertyId, properties.id))
    .leftJoin(customers, eq(enquiries.email, customers.email))
    .orderBy(desc(enquiries.createdAt))
    .limit(limit)
    .offset(offset);

  const data = await query.catch((err) => {
    console.log("DB Error: ", err);
    throw new Error("Database Error");
  });

  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="flex flex-col gap-4">
          <div className="flex w-full flex-row gap-2 items-center justify-between">
            <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
              Property Enquiries
            </h5>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
                <BreadcrumbItem href="/">Home</BreadcrumbItem>
                <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
                <BreadcrumbItem href="#">Property</BreadcrumbItem>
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

        <div className="w-full overflow-x-auto rounded-xl bg-slate-100 p-5 dark:bg-gray-900">
          <Table>
            <TableHead>
              <TableRow>
                <TableHeadCell>S. No.</TableHeadCell>
                <TableHeadCell>Name</TableHeadCell>
                <TableHeadCell>Email</TableHeadCell>
                <TableHeadCell>Subject</TableHeadCell>
                <TableHeadCell>Property</TableHeadCell>
                <TableHeadCell>Check-in</TableHeadCell>
                <TableHeadCell>Check-out</TableHeadCell>
                <TableHeadCell>Status</TableHeadCell>
                <TableHeadCell>Created At</TableHeadCell>
                <TableHeadCell>Actions</TableHeadCell>
              </TableRow>
            </TableHead>
            <TableBody className="divide-y">
              {data.map((enquiry, index) => (
                <TableRow
                  className="bg-white dark:border-gray-700 dark:bg-gray-800"
                  key={enquiry.id}
                >
                  <TableCell>{index + 1}</TableCell>
                  <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white">
                    {enquiry.customerId ? (
                      <Link 
                        href={`/admin/customers/${enquiry.customerId}`}
                        className="text-blue-600 hover:text-blue-800 hover:underline dark:text-blue-200 dark:hover:text-blue-400"
                      >
                        {enquiry.firstName} {enquiry.lastName}
                      </Link>
                    ) : (
                      <span className="text-gray-500 dark:text-gray-400">
                        {enquiry.firstName} {enquiry.lastName}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>{enquiry.email}</TableCell>
                  <TableCell>{enquiry.subject}</TableCell>
                  <TableCell>{enquiry.property?.slug || '-'}</TableCell>
                  <TableCell>
                    {enquiry.checkinDate ? new Date(enquiry.checkinDate).toLocaleDateString() : '-'}
                  </TableCell>
                  <TableCell>
                    {enquiry.checkoutDate ? new Date(enquiry.checkoutDate).toLocaleDateString() : '-'}
                  </TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      enquiry.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      enquiry.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                      enquiry.status === 'resolved' ? 'bg-green-100 text-green-800' :
                      enquiry.status === 'closed' ? 'bg-gray-100 text-gray-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {enquiry.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    {new Date(enquiry.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-row items-center gap-3">
                      <ViewEnquiryButton enquiry={enquiry} />
                      <DeleteEnquiryButton id={enquiry.id} />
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