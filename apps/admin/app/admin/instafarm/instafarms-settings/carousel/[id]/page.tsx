import { Breadcrumb, BreadcrumbItem, Card } from "flowbite-react";
import { ServerPageProps } from "@/utils/types";
import { db } from "@repo/db/db";
import { carousel, carouselPhotos, photos } from "@repo/db/schema";
import { eq } from "@repo/db/drizzle-orm";
import CarouselEditor from "./CarouselEditor";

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
     
  // Fetch carousel data with images
  const data = await db
    .select({
      id: carousel.id,
      heading: carousel.heading,
      subHeading: carousel.subHeading,
      weight: carousel.weight,
      // slug: carousel.slug,
      createdAt: carousel.createdAt,
      updatedAt: carousel.updatedAt,
    })
    .from(carousel)
    .where(eq(carousel.id, idString))
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });
       
  if (data.length === 0) {
    throw new Error("Not Found");
  }

  // Fetch associated images
  const carouselImages = await db
    .select({
      key: carouselPhotos.key,
      photoUrl: photos.photoUrl,
    })
    .from(carouselPhotos)
    .leftJoin(photos, eq(carouselPhotos.photoId, photos.id))
    .where(eq(carouselPhotos.carouselId, idString))
    .catch((err) => {
      console.log("Images DB Error: ", err);
      return [];
    });

  // Combine data with images
  const carouselData = {
    ...data[0],
    desktopBannerUrl: carouselImages.find(img => img.key === 'desktop_banner')?.photoUrl || null,
    mobileBannerUrl: carouselImages.find(img => img.key === 'mobile_banner')?.photoUrl || null,
  };
     
  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="flex flex-col gap-2">
          <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
            Carousel Item
          </h5>
                     
          <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
            <BreadcrumbItem href="/">Home</BreadcrumbItem>
            <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
            <BreadcrumbItem href="/admin/instafarm/instafarms-settings">
              Instafarm Settings
            </BreadcrumbItem>
            <BreadcrumbItem href="#">Edit Carousel</BreadcrumbItem>
          </Breadcrumb>
        </div>
                 
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 overflow-x-auto rounded-xl bg-slate-100 p-6 dark:bg-gray-900">
          <h6 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">
            Edit Carousel Item
          </h6>
          <CarouselEditor data={carouselData} />
        </div>
      </Card>
    </div>
  );
}