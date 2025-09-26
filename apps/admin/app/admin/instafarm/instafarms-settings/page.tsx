import { parseLimitOffset } from "@/utils/server-utils";
import { ServerPageProps } from "@/utils/types";
import { db } from "@repo/db/db";
import { carouselFields, cmsFields, tagFields } from "@repo/db/fields";
import { carousel, carouselPhotos, cms, photos, tags, } from "@repo/db/schema";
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
import { HiPencil } from "react-icons/hi";
// import { desc } from "@repo/db/drizzle-orm";
import NewItemDropdown from "@/components/NewItemDropdown";
import Pagination from "@/components/Pagination";
import { and, desc, eq } from "@repo/db/drizzle-orm";
import Link from "next/link";
import DeleteCarouselButton from "./DeleteCarouselButton";
import DeleteCmsButton from "./DeleteCmsButton";
import DeleteTagButton from "./DeleteTagButton";

export default async function Page({ searchParams }: ServerPageProps) {
  const { limit, offset } = parseLimitOffset(await searchParams);

  // Fetch CMS data
  const cmsData = await db
    .select(cmsFields)
    .from(cms)
    .orderBy(desc(cms.createdAt))
    .limit(limit)
    .offset(offset)
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  // Fetch Tags data
  const tagsData = await db
    .select(tagFields)
    .from(tags)
    .orderBy(desc(tags.createdAt))
    .limit(limit)
    .offset(offset)
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

const carouselData = await db
  .select(carouselFields)
  .from(carousel)
  .orderBy(desc(carousel.createdAt))
  .limit(limit)
  .offset(offset);

// Then, get the photos for each carousel item
const carouselDataWithPhotos = await Promise.all(
  carouselData.map(async (carouselItem) => {
    // Get desktop banner
    const desktopBanner = await db
      .select({ photoUrl: photos.photoUrl })
      .from(carouselPhotos)
      .innerJoin(photos, eq(carouselPhotos.photoId, photos.id))
      .where(
        and(
          eq(carouselPhotos.carouselId, carouselItem.id),
          eq(carouselPhotos.key, 'desktop_banner')
        )
      )
      .limit(1);

    // Get mobile banner
    const mobileBanner = await db
      .select({ photoUrl: photos.photoUrl })
      .from(carouselPhotos)
      .innerJoin(photos, eq(carouselPhotos.photoId, photos.id))
      .where(
        and(
          eq(carouselPhotos.carouselId, carouselItem.id),
          eq(carouselPhotos.key, 'mobile_banner')
        )
      )
      .limit(1);

    return {
      ...carouselItem,
      desktopBannerUrl: desktopBanner[0]?.photoUrl || null,
      mobileBannerUrl: mobileBanner[0]?.photoUrl || null,
    };
  })
);

  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="flex flex-col gap-4">
          <div className="flex w-full flex-row gap-2 items-center justify-between">
            <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
              Instafarm Settings
            </h5>

            <NewItemDropdown />
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
              <BreadcrumbItem href="/">Home</BreadcrumbItem>
              <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
              <BreadcrumbItem href="#">Instafarm Settings</BreadcrumbItem>
            </Breadcrumb>
            </div>
          </div>

          {/* Use the client component */}
        </div>
        <div className="flex flex-col gap-4 overflow-y-auto">
          
        {/* CMS Section */}
        <div className="mx-auto w-[900px] overflow-x-auto rounded-xl bg-slate-100 p-5 dark:bg-gray-900">
          <h6 className="mb-4 text-lg font-bold tracking-tight text-gray-900 dark:text-white">
            CMS Content
          </h6>
          <Table>
            <TableHead>
              <TableRow>
                <TableHeadCell>S. No.</TableHeadCell>
                <TableHeadCell>Title</TableHeadCell>
                <TableHeadCell>Heading</TableHeadCell>
                <TableHeadCell>Status</TableHeadCell>
                <TableHeadCell>Actions</TableHeadCell>
              </TableRow>
            </TableHead>
            <TableBody className="divide-y">
              {cmsData.map(({ id, title, heading, isActive }, index) => (
                <TableRow
                  className="bg-white dark:border-gray-700 dark:bg-gray-800"
                  key={id}
                >
                  <TableCell>{index + 1}</TableCell>
                  <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white">
                    {title}
                  </TableCell>
                  <TableCell className="text-gray-900 dark:text-white">
                    {heading}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`px-2 py-1 rounded text-sm ${isActive
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                        }`}
                    >
                      {isActive ? "Active" : "Inactive"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-row items-center gap-3">
                      <a href={`/admin/instafarm/instafarms-settings/cms/${id}`} className="w-fit">
                        <div className="rounded-md bg-blue-600 p-1">
                          <HiPencil size={20} className="text-white" />
                        </div>
                      </a>
                      <DeleteCmsButton id={id} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Carousel Section */}
        <div className="mx-auto w-[900px] overflow-x-auto rounded-xl bg-slate-100 p-5 dark:bg-gray-900 mt-5">
          <h6 className="mb-4 text-lg font-bold tracking-tight text-gray-900 dark:text-white">
            Carousel Items
          </h6>
          <Table>
            <TableHead>
              <TableRow>
                <TableHeadCell>S. No.</TableHeadCell>
                <TableHeadCell>Desktop Banner</TableHeadCell>
                <TableHeadCell>Mobile Banner</TableHeadCell>
                <TableHeadCell>Heading</TableHeadCell>
                <TableHeadCell>Weight</TableHeadCell>
                <TableHeadCell>Actions</TableHeadCell>
              </TableRow>
            </TableHead>
            <TableBody className="divide-y">
              {carouselDataWithPhotos.map(({ id, heading, weight, desktopBannerUrl, mobileBannerUrl }, index) => (
                <TableRow key={id} className="bg-white dark:border-gray-700 dark:bg-gray-800">
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>
                    {desktopBannerUrl ? (
                      <img
                        src={desktopBannerUrl}
                        alt="Desktop banner"
                        className="w-16 h-10 object-cover rounded"
                      />
                    ) : (
                      <span className="text-gray-400">No image</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {mobileBannerUrl ? (
                      <img
                        src={mobileBannerUrl}
                        alt="Mobile banner"
                        className="w-16 h-10 object-cover rounded"
                      />
                    ) : (
                      <span className="text-gray-400">No image</span>
                    )}
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-medium text-gray-900 dark:text-white">
                    {heading}
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-medium text-gray-900 dark:text-white">
                    {weight}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-row items-center gap-3">
                      <Link href={`/admin/instafarm/instafarms-settings/carousel/${id}`} className="w-fit">
                        <div className="rounded-md bg-blue-600 p-1">
                          <HiPencil size={20} className="text-white" />
                        </div>
                      </Link>
                      <DeleteCarouselButton id={id} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Tags Section */}
        <div className="mx-auto w-[900px] overflow-x-auto rounded-xl bg-slate-100 p-5 dark:bg-gray-900 mt-5">
          <h6 className="mb-4 text-lg font-bold tracking-tight text-gray-900 dark:text-white">
            Tags
          </h6>
          <Table>
            <TableHead>
              <TableRow>
                <TableHeadCell>S. No.</TableHeadCell>
                <TableHeadCell>Name</TableHeadCell>
                <TableHeadCell>Color</TableHeadCell>
                <TableHeadCell>Actions</TableHeadCell>
              </TableRow>
            </TableHead>
            <TableBody className="divide-y">
              {tagsData.map(({ id, name, color }, index) => (
                <TableRow
                  className="bg-white dark:border-gray-700 dark:bg-gray-800"
                  key={id}
                >
                  <TableCell>{index + 1}</TableCell>
                  <TableCell className="font-medium whitespace-nowrap text-gray-900 dark:text-white">
                    {name}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {color && (
                        <div
                          className="w-4 h-4 rounded"
                          style={{ backgroundColor: color }}
                        ></div>
                      )}
                      <span className="text-gray-900 dark:text-white">
                        {color || "No color"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-row items-center gap-3">
                      <a href={`/admin/instafarm/instafarms-settings/tags/${id}`} className="w-fit">
                        <div className="rounded-md bg-blue-600 p-1">
                          <HiPencil size={20} className="text-white" />
                        </div>
                      </a>
                      <DeleteTagButton id={id} />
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