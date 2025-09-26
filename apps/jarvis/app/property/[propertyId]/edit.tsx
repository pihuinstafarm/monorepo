import CardHeading from "@/components/CardHeading";
import Input from "@/components/input/Input";
import PropertyDetailLayout from "@/components/property/PropertyLayout";
import ThemedButton from "@/components/ThemedButton";
import { ThemedCard } from "@/components/ThemedCard";
import { usePopup } from "@/store/loadingPopupStore";
import { useProperties } from "@/store/propertyStore";
import { useCurrentProperty } from "@/hooks/useCurrentProperty";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { StyleSheet, View, Text } from "react-native";
import Select from "@/components/input/Select";
import { Property, PropertyData } from "@/types";
import { displayNumber, parseStringToNumber } from "@/constants/common";
import TimeSelector from "@/components/input/TimeSelector";

const PropertyEditTitle = React.memo(() => {
  const router = useRouter();
  const [data, setData] = useState<Partial<PropertyData>>({
    propertyName: "",
    propertyTypeId: "",
    baseGuestCount: undefined,
    maxGuestCount: undefined,
  });
  const [loaded, setLoaded] = useState<boolean>(false);
  const { updatePropertyDetail, propertyTypes } = useProperties();
  const property = useCurrentProperty();
  const popup = usePopup();

  const handleSave = async () => {
    if (!property) return popup.setError("This property does not exist.");
    await updatePropertyDetail(property.id, data);
  };

  const backButtonCallback = () => {
    router.replace(`/property/${property?.id}`);
  };

  const propertyTypeOptions = useMemo(
    () => propertyTypes.map((x) => ({ id: x.id, label: x.name })),
    [propertyTypes]
  );

  useEffect(() => {
    if (property && !loaded) {
      setData({
        propertyName: property.propertyName,
        propertyTypeId: property.propertyTypeId,
        baseGuestCount: property.baseGuestCount,
        maxGuestCount: property.maxGuestCount,
        defaultGstPercentage: property.defaultGstPercentage,
        checkinTime: property.checkinTime
          ? property.checkinTime.substring(0, 5)
          : null,
        checkoutTime: property.checkoutTime
          ? property.checkoutTime.substring(0, 5)
          : null,
      });
      setLoaded(true);
    }
  }, [property, loaded]);

  return (
    <PropertyDetailLayout backButtonCallback={backButtonCallback}>
      <View style={styles.page}>
        <ThemedCard style={styles.container}>
          <CardHeading title={"Title"}></CardHeading>
          <Input
            value={data.propertyName}
            updateValue={(d) => setData({ ...data, propertyName: d })}
          />
        </ThemedCard>
        <ThemedCard style={styles.container}>
          <CardHeading title="Property Type"></CardHeading>
          <Select
            value={data?.propertyTypeId}
            updateValue={(d) => setData({ ...data, propertyTypeId: d })}
            optionsWithIds={propertyTypeOptions}
          ></Select>
        </ThemedCard>
        <ThemedCard style={styles.container}>
          <CardHeading title="Base Guest Limit"></CardHeading>
          <Input
            value={displayNumber(data.baseGuestCount)}
            updateValue={(d) =>
              setData({
                ...data,
                baseGuestCount: d.length
                  ? parseStringToNumber(d) || data.baseGuestCount
                  : null,
              })
            }
            inputMode="numeric"
          ></Input>
          <CardHeading title="Max Guest Limit"></CardHeading>
          <Input
            value={displayNumber(data.maxGuestCount)}
            updateValue={(d) =>
              setData({
                ...data,
                maxGuestCount: d.length
                  ? parseStringToNumber(d) || data.baseGuestCount
                  : null,
              })
            }
            inputMode="numeric"
          ></Input>
        </ThemedCard>
        <ThemedCard style={styles.container}>
          <CardHeading title="Default GST %"></CardHeading>
          <Input
            value={displayNumber(data.defaultGstPercentage)}
            updateValue={(d) =>
              setData({
                ...data,
                defaultGstPercentage: d.length
                  ? parseStringToNumber(d) || data.defaultGstPercentage
                  : null,
              })
            }
            inputMode="numeric"
          ></Input>
        </ThemedCard>
        <ThemedCard style={styles.container}>
          <CardHeading title="Checkin Time [HH:mm]"></CardHeading>
          <TimeSelector
            timestamp={data.checkinTime || null}
            update={(d) => setData({ ...data, checkinTime: d })}
          />
          <CardHeading title="Checkout Time [HH:mm]"></CardHeading>
          <TimeSelector
            timestamp={data.checkoutTime || null}
            update={(d) => setData({ ...data, checkoutTime: d })}
          />
        </ThemedCard>
        <ThemedButton title="Save" callback={handleSave} />
      </View>
    </PropertyDetailLayout>
  );
});

const styles = StyleSheet.create({
  page: {
    margin: 20,
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },
  container: {
    display: "flex",
    flexDirection: "column",
    padding: 20,
    gap: 10,
  },
  errorText: {
    fontSize: 20,
  },
});

export default PropertyEditTitle;
