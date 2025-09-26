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

const RoomDetail = React.memo(() => {
  const router = useRouter();
  const [data, setData] = useState<Partial<PropertyData>>();
  const [loaded, setLoaded] = useState<boolean>(false);
  const { updatePropertyDetail, propertyTypes } = useProperties();
  const property = useCurrentProperty();
  const popup = usePopup();

  const handleSave = async () => {
    if (!property) return popup.setError("This property does not exist.");
    if (data) {
      await updatePropertyDetail(property.id, data);
    }
  };

  const backButtonCallback = () => {
    router.replace(`/property/${property?.id}`);
  };

  useEffect(() => {
    if (property && !loaded) {
      setData({
        bedroomCount: property.bedroomCount,
        bathroomCount: property.bathroomCount,
        doubleBedCount: property.doubleBedCount,
        singleBedCount: property.singleBedCount,
        mattressCount: property.mattressCount,
      });
      setLoaded(true);
    }
  }, [property, loaded]);

  return (
    <PropertyDetailLayout backButtonCallback={backButtonCallback}>
      <View style={styles.page}>
        <ThemedCard style={styles.container}>
          <CardHeading title="Room Count"></CardHeading>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text>Bedroom Count</Text>
            </View>
            <Input
              value={displayNumber(data?.bedroomCount)}
              updateValue={(d) =>
                setData({
                  ...data,
                  bedroomCount: d.length
                    ? parseStringToNumber(d) || data?.bedroomCount
                    : null,
                })
              }
              inputMode="numeric"
            />
          </View>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text>Bathroom Count</Text>
            </View>
            <Input
              value={displayNumber(data?.bathroomCount)}
              updateValue={(d) =>
                setData({
                  ...data,
                  bathroomCount: d.length
                    ? parseStringToNumber(d) || data?.bathroomCount
                    : null,
                })
              }
              inputMode="numeric"
            />
          </View>
        </ThemedCard>
        <ThemedCard style={styles.container}>
          <CardHeading title="Bed count"></CardHeading>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text>Single Bed Count</Text>
            </View>
            <Input
              value={displayNumber(data?.singleBedCount)}
              updateValue={(d) =>
                setData({
                  ...data,
                  singleBedCount: d.length
                    ? parseStringToNumber(d) || data?.singleBedCount
                    : null,
                })
              }
              inputMode="numeric"
            />
          </View>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text>Double Bed Count</Text>
            </View>
            <Input
              value={displayNumber(data?.doubleBedCount)}
              updateValue={(d) =>
                setData({
                  ...data,
                  doubleBedCount: d.length
                    ? parseStringToNumber(d) || data?.doubleBedCount
                    : null,
                })
              }
              inputMode="numeric"
            />
          </View>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text>Mattress Count</Text>
            </View>
            <Input
              value={displayNumber(data?.mattressCount)}
              updateValue={(d) =>
                setData({
                  ...data,
                  mattressCount: d.length
                    ? parseStringToNumber(d) || data?.mattressCount
                    : null,
                })
              }
              inputMode="numeric"
            />
          </View>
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
  row: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});

export default RoomDetail;
