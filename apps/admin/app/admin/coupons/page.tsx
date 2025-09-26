import Pagination from "@/components/Pagination";
import { parseLimitOffset } from "@/utils/server-utils";
import { Coupon, ServerPageProps } from "@/utils/types";
import { db } from "@repo/db/db";
import { desc } from "@repo/db/drizzle-orm";
import { couponFields } from "@repo/db/fields";
import { coupons } from "@repo/db/schema";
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
import DeleteCouponButton from "./DeleteCouponButton";

export default async function Page({ searchParams }: ServerPageProps) {
  const { limit, offset } = parseLimitOffset(await searchParams);

  const data = await db
    .select(couponFields)
    .from(coupons)
    .orderBy(desc(coupons.createdAt))
    .limit(limit)
    .offset(offset)
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  const formatDiscount = (coupon: Coupon) => {
    if (coupon.discountPercentage) {
      return `${coupon.discountPercentage}%`;
    }
    if (coupon.flatDiscount) {
      return `₹${coupon.flatDiscount}`;
    }
    return "N/A";
  };

  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="flex flex-col gap-4">
          <div className="space-between flex w-full flex-row gap-2 items-center justify-between">
            <div>
              <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
                Coupons
              </h5>
            </div>
            <div>
              <Link href="/admin/coupons/create" className="cursor-pointer">
                  <Button>New</Button>
              </Link>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row">
            <div className="flex-1">
              <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
                <BreadcrumbItem href="/">Home</BreadcrumbItem>
                <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
                <BreadcrumbItem href="#">Coupons</BreadcrumbItem>
              </Breadcrumb>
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
                  <TableHeadCell className="whitespace-nowrap">Code</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Discount</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Min Amount</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Max Uses</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Used</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Status</TableHeadCell>
                  <TableHeadCell className="whitespace-nowrap">Actions</TableHeadCell>
                </TableRow>
              </TableHead>
              <TableBody className="divide-y">
                {data.map((coupon, index) => (
                  <TableRow
                    className="bg-white dark:border-gray-700 dark:bg-gray-800"
                    key={coupon.id}
                  >
                    <TableCell className="whitespace-nowrap">{index + 1}</TableCell>
                    <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white min-w-0">
                      <div className="truncate max-w-[120px] sm:max-w-none">
                        {coupon.name}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm whitespace-nowrap min-w-0">
                      <div className="truncate max-w-[80px] sm:max-w-none">
                        {coupon.code}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium whitespace-nowrap">
                      {formatDiscount(coupon)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">₹{coupon.minBookingAmount}</TableCell>
                    <TableCell className="whitespace-nowrap">{coupon.maxUses}</TableCell>
                    <TableCell className="whitespace-nowrap">{coupon.usedCount}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      <Badge color="black">
                        {coupon.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-row items-center gap-3">
                        <a href={`/admin/coupons/${coupon.id}`} className="w-fit">
                          <div className="rounded-md bg-blue-600 p-1 hover:bg-blue-700 transition-colors">
                            <HiPencil size={20} className="text-white" />
                          </div>
                        </a>
                        <DeleteCouponButton id={coupon.id} />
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