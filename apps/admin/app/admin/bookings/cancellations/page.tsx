import { getAdminCancelledBookingsList } from "@/actions/bookingActions";
import Pagination from "@/components/Pagination";
import Searchbar from "@/components/Searchbar";
import { parseFilterParams, parseLimitOffset } from "@/utils/server-utils";
import { CancelledBookingQueryResult, ServerPageProps } from "@/utils/types";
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
import RefundStatusDropdown from "./RefundStatusDropdown";

const searchbarKeys = [
  "Property Code",
  "Property Name",
  "Booking Creator Name",
  "Refund Status",
];

export default async function Page({ searchParams }: ServerPageProps) {
  const { limit, offset } = parseLimitOffset(await searchParams);
  const filterParams = parseFilterParams(await searchParams);

  // const baseQuery = db
  //   .select({
  //     ...bookingFields,
  //     refundStatus: cancellations.refundStatus,
  //     refundAmount: cancellations.refundAmount,
  //     cancellationType: cancellations.cancellationType,
  //   })
  //   .from(bookings)
  //   .leftJoin(properties, eq(bookings.propertyId, properties.id))
  //   .leftJoin(customers, eq(bookings.customerId, customers.id))
  //   .leftJoin(cancellations, eq(bookings.id, cancellations.bookingId))
  //   .leftJoin(users, eq(bookings.createdBy, users.id));

  // let finalQuery = baseQuery.where(isNotNull(cancellations.bookingId));

  // if (filterParams) {
  //   const baseCondition = isNotNull(cancellations.bookingId);
    
  //   if (filterParams.searchKey === "Property Code") {
  //     finalQuery = baseQuery.where(
  //       and(
  //         baseCondition,
  //         like(properties.propertyCode, `${filterParams.searchValue}%`)
  //       )
  //     );
  //   } else if (filterParams.searchKey === "Property Name") {
  //     finalQuery = baseQuery.where(
  //       and(
  //         baseCondition,
  //         like(properties.propertyName, `${filterParams.searchValue}%`)
  //       )
  //     );
  //   } else if (filterParams.searchKey === "Booking Creator Name") {
  //     finalQuery = baseQuery.where(
  //       and(
  //         baseCondition,
  //         like(
  //           sql`LOWER(COALESCE(${users.firstName}, '') || ' ' || COALESCE(${users.lastName}, ''))`,
  //           `${filterParams.searchValue.toLowerCase()}%`
  //         )
  //       )
  //     );
  //   } else if (filterParams.searchKey === "Refund Status") {
  //     finalQuery = baseQuery.where(
  //       and(
  //         baseCondition,
  //         like(cancellations.refundStatus, `${filterParams.searchValue}%`)
  //       )
  //     );
  //   }
  // }

  // const data = await finalQuery
  //   .limit(limit)
  //   .offset(offset)
  //   .orderBy(desc(bookings.createdAt))
  //   .catch((err: Error) => {
  //     console.log("DB Error: ", err);
  //     throw new Error("Database Error");
  //   });

  const result = await getAdminCancelledBookingsList({
    limit,
    offset,
    searchKey: filterParams?.searchKey,
    searchValue: filterParams?.searchValue,
  });

  if (result.error) {
    throw new Error(result.error);
  }

  const data = result.success || [];

  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        {/* Header section with responsive layout */}
        <div className="flex w-full flex-col gap-4">
          {/* Title and breadcrumb section */}
          <div className="flex w-full flex-col gap-2 lg:w-auto">
            <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
              Cancellations
            </h5>
          </div>

          {/* Search section */}
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-end lg:w-auto lg:flex-shrink-0">
            <div className="flex-1">
              <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
                <BreadcrumbItem href="/">Home</BreadcrumbItem>
                <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
                <BreadcrumbItem href="#">Cancellations</BreadcrumbItem>
              </Breadcrumb>
            </div>
            {/* Searchbar container with responsive width */}
            <div className="flex-1">
              <Searchbar
                searchKeys={searchbarKeys}
                defaultSearchKey={filterParams?.searchKey || "Property Code"}
              />
            </div>
          </div>
        </div>

        <div className="w-full overflow-hidden rounded-xl bg-slate-100 p-3 sm:p-5 dark:bg-gray-900">
          <div className="overflow-x-auto">
            <Table className="min-w-full">
              <TableHead>
                <TableRow>
                  <TableHeadCell className="whitespace-nowrap">S. No.</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Property</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Customer Name</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Guest Count</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Booking Cancelled by</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Checkin</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Checkout</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Refund Amount</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Refund Status</TableHeadCell>
                </TableRow>
              </TableHead>
              <TableBody className="divide-y">
                {data.map((booking: CancelledBookingQueryResult, index: number) => (
                  <TableRow
                    className="bg-white dark:border-gray-700 dark:bg-gray-800"
                    key={booking.id}
                  >
                    <TableCell className="whitespace-nowrap">{offset + index + 1}</TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white min-w-0">
                      <div className="truncate max-w-[200px] sm:max-w-none">
                        {booking.property?.propertyCode &&
                          `${booking.property.propertyCode} -`}{" "}
                        {booking.property?.propertyName}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white min-w-0">
                      <div className="truncate max-w-[150px] sm:max-w-none">
                        {booking.customer?.firstName} {booking.customer?.lastName}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white">
                      {booking.adultCount}-{booking.childrenCount}-
                      {booking.infantCount}
                    </TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white min-w-0">
                      <div className="truncate max-w-[150px] sm:max-w-none">
                          {/* {booking.bookingCreator?.firstName}{" "}
                          {booking.bookingCreator?.lastName} */}
                          {booking.adminCreatedBy ? 
                            `Admin: ${booking.adminCreatedBy.substring(0, 8)}...` : 
                            booking.createdBy ? 
                              `User: ${booking.createdBy.substring(0, 8)}...` : 
                              'N/A'
                          }
                      </div>
                    </TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white">
                      {booking.checkinDate}
                    </TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white">
                      {booking.checkoutDate}
                    </TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white">
                      ₹{booking.refundAmount || 0}
                    </TableCell>
                    <TableCell>
                      <RefundStatusDropdown 
                        bookingId={booking.id} 
                        currentStatus={booking.refundStatus || "Pending"} 
                      />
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