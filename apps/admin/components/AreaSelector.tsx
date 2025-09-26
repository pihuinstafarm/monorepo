// AreaSelector.tsx
"use client";

import { getAreas } from "@/actions/areaActions";
import { getCities } from "@/actions/cityActions";
import LabelWrapper from "@/components/LabelWrapper";
import { Property, _Area, _City, State, AreaWithLocation } from "@/utils/types";
import { Select } from "flowbite-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

interface AreaSelectorProps {
  data?: Property;
  areaData: _Area[]; // Keep this as _Area[] since PropertyEditor passes this
  cityData: _City[];
  stateData: State[];
}

export default function AreaSelector(props: AreaSelectorProps) {
  const [cityData, setCityData] = useState<_City[]>(props.cityData);
  const [areaData, setAreaData] = useState<AreaWithLocation[]>([]); // Use AreaWithLocation for fetched data

  const updateCityData = async () => {
    const stateId = (document.getElementById("stateId") as HTMLSelectElement)
      .value;
    setCityData([]);
    setAreaData([]);
    if (stateId) {
      await getCities(stateId).then((res) => {
        if (res.data) {
          setCityData(res.data);
        } else if (res.error) {
          toast.error(res.error);
        }
      });
    }
  };

  const updateAreaData = async () => {
    const cityId = (document.getElementById("cityId") as HTMLSelectElement)
      .value;
    setAreaData([]);
    if (cityId) {
      await getAreas(cityId).then((res) => {
        if (res.data) {
          setAreaData(res.data); // This now matches AreaWithLocation[]
        } else if (res.error) {
          toast.error(res.error);
        }
      });
    }
  };

  useEffect(() => {
    if (props.data?.stateId) {
      (document.getElementById("stateId") as HTMLSelectElement).value =
        props.data.stateId;
    }
    if (props.data?.cityId) {
      (document.getElementById("cityId") as HTMLSelectElement).value =
        props.data.cityId;
    }
    if (props.data?.areaId) {
      (document.getElementById("areaId") as HTMLSelectElement).value =
        props.data.areaId;
    }
  }, [props.data]);

  return (
    <>
      <LabelWrapper label="State">
        <Select id="stateId" name="stateId" onChange={updateCityData}>
          <option value="">Select State</option>
          {props.stateData.map((state) => (
            <option key={state.id} value={state.id}>
              {state.state}
            </option>
          ))}
        </Select>
      </LabelWrapper>
      <LabelWrapper label="City">
        <Select
          id="cityId"
          name="cityId"
          disabled={cityData.length === 0}
          onChange={updateAreaData}
        >
          <option value="">Select City</option>
          {cityData.map((city) => (
            <option key={city.id} value={city.id}>
              {city.city}
            </option>
          ))}
        </Select>
      </LabelWrapper>
      <LabelWrapper label="Area">
        <Select id="areaId" name="areaId" disabled={areaData.length === 0}>
          <option value="">Select Area</option>
          {areaData.map((area) => (
            <option key={area.id} value={area.id}>
              {area.area}
            </option>
          ))}
        </Select>
      </LabelWrapper>
    </>
  );
}