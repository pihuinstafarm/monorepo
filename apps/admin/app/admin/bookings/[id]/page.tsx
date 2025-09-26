import { getBookingById } from "@/actions/bookingActions";
import { ServerPageProps } from "@/utils/types";
import { Breadcrumb, BreadcrumbItem, Card } from "flowbite-react";
import BookingEditor from "./BookingEditor";

export default async function Page({ params }: ServerPageProps) {
  const { id } = await params;

  let idString = "";
  if (id === undefined) {
    idString = "";
  } else if (typeof id === "string") {
    idString = id;
  } else {
    idString = id[0];
  }

  const result = await getBookingById(idString);
  
  if (!result.success) {
    throw new Error(result.error || "Failed to load booking");
  }
  
  const { booking, payments } = result.data as { booking: any, payments: any };



  // const data = await db
  //   .select(bookingFields)
  //   .from(bookings)
  //   .leftJoin(properties, eq(bookings.propertyId, properties.id))
  //   .leftJoin(customers, eq(bookings.customerId, customers.id))
  //   .leftJoin(cancellations, eq(bookings.id, cancellations.bookingId))
  //   .leftJoin(users, eq(cancellations.referencePersonId, users.id))
  //   .where(eq(bookings.id, idString))
  //   .catch((err) => {
  //     console.log("DB Error: ", err);
  //     throw new Error("Database Error");
  //   });

  // if (data.length === 0) {
  //   throw new Error("Not Found");
  // }

  // const paymentData = await db
  //   .select(_paymentFields)
  //   .from(payments)
  //   .where(eq(payments.bookingId, idString));

  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="flex flex-col gap-2">
          <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
            Bookings
          </h5>

          <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
            <BreadcrumbItem href="/">Home</BreadcrumbItem>
            <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
            <BreadcrumbItem href="/admin/bookings">Bookings</BreadcrumbItem>
            <BreadcrumbItem href="#">Edit</BreadcrumbItem>
          </Breadcrumb>
        </div>

        <div className="w-full mx-auto rounded-xl bg-slate-100 p-4 sm:p-6 lg:p-8 dark:bg-gray-900">
          <div className="flex flex-row items-center justify-between mb-6">
            <h6 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">
              Edit Booking
            </h6>
          </div>
          <BookingEditor data={booking} paymentData={payments} />
        </div>
      </Card>
    </div>
  );
}
