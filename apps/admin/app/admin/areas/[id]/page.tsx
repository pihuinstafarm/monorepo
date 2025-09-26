import { Breadcrumb, BreadcrumbItem, Card } from "flowbite-react";
import { StateFieldSelection, CityFieldSelection, ServerPageProps } from "@/utils/types";
import { db } from "@repo/db/db";
import { _cityFields, areaFields, stateFields } from "@repo/db/fields";
import { areas, cities, states } from "@repo/db/schema";
import { eq } from "@repo/db/drizzle-orm";
import AreaEditor from "./AreaEditor";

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

  const data = await db
    .select(areaFields)
    .from(areas)
    .leftJoin(cities, eq(areas.cityId, cities.id))
    .leftJoin(states, eq(cities.stateId, states.id))
    .where(eq(areas.id, idString))
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  if (data.length === 0) {
    throw new Error("Not Found");
  }

  let cityData: CityFieldSelection[] = [];
  if (data[0].state) {
    const rawCityData = await db
      .select(_cityFields)
      .from(cities)
      .where(eq(cities.stateId, data[0].state.id))
      .catch((err) => {
        console.log("DB Error: ", err);
        throw new Error("Database Error");
      });
      
    cityData = rawCityData.map(city => ({
      id: city.id,
      city: city.city,
      stateId: city.stateId
    }));
  }

  const rawStateData = await db
    .select(stateFields)
    .from(states)
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  const stateData: StateFieldSelection[] = rawStateData.map(state => ({
    id: state.id,
    state: state.state
  }));

  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="flex flex-col gap-2">
          <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
            Areas
          </h5>

          <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
            <BreadcrumbItem href="/">Home</BreadcrumbItem>
            <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
            <BreadcrumbItem href="/admin/areas">Areas</BreadcrumbItem>
            <BreadcrumbItem href="#">Edit</BreadcrumbItem>
          </Breadcrumb>
        </div>

        {/* Responsive form container */}
        <div className="w-full max-w-2xl mx-auto rounded-xl bg-slate-100 p-4 sm:p-6 lg:p-8 dark:bg-gray-900">
          <h6 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white mb-6">
            Edit Area
          </h6>
          <AreaEditor
            data={data[0]}
            stateData={stateData}
            cityData={cityData}
          />
        </div>
      </Card>
    </div>
  );
}