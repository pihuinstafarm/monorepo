import { ThemedView } from "@/components/ThemedView";
import { DynamicStyleView } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import { _PropertyData, Property, PropertyData } from "@/types";
import React, { useMemo, useState } from "react";
import { Animated, SafeAreaView, StyleSheet, View } from "react-native";
import { ThemedCard } from "@/components/ThemedCard";
import CardHeading from "@/components/CardHeading";
import Input from "@/components/input/Input";
import PropertyDefaultPricing from "@/components/property/DefaultPricing";
import ThemedButton from "@/components/ThemedButton";
import { useNavigation, useRouter } from "expo-router";
import { useProperties } from "@/store/propertyStore";
import PageHeading from "@/components/PageHeading";

const NewPropertyScreen = () => {
  const colors = useColors();
  const navigate = useNavigation();
  const { createNewProperty } = useProperties();
  const router = useRouter();
  const [newProperty, setNewProperty] = useState<Omit<_PropertyData, "id">>({
    propertyName: "",
    propertyCode: "",
    baseGuestCount: null,
    maxGuestCount: null,

    weekdayPrice: null,
    weekdayAdultExtraGuestCharge: null,
    weekdayChildExtraGuestCharge: null,
    weekdayInfantExtraGuestCharge: null,
    weekdayBaseGuestCount: null,
    weekdayDiscount: null,

    weekendPrice: null,
    weekendAdultExtraGuestCharge: null,
    weekendChildExtraGuestCharge: null,
    weekendInfantExtraGuestCharge: null,
    weekendBaseGuestCount: null,
    weekendDiscount: null,

    weekendSaturdayPrice: null,
    weekendSaturdayAdultExtraGuestCharge: null,
    weekendSaturdayChildExtraGuestCharge: null,
    weekendSaturdayInfantExtraGuestCharge: null,
    weekendSaturdayBaseGuestCount: null,
    weekendSaturdayDiscount: null,

    mondayPrice: null,
    mondayAdultExtraGuestCharge: null,
    mondayChildExtraGuestCharge: null,
    mondayInfantExtraGuestCharge: null,
    mondayBaseGuestCount: null,
    mondayDiscount: null,

    tuesdayPrice: null,
    tuesdayAdultExtraGuestCharge: null,
    tuesdayChildExtraGuestCharge: null,
    tuesdayInfantExtraGuestCharge: null,
    tuesdayBaseGuestCount: null,
    tuesdayDiscount: null,

    wednesdayPrice: null,
    wednesdayAdultExtraGuestCharge: null,
    wednesdayChildExtraGuestCharge: null,
    wednesdayInfantExtraGuestCharge: null,
    wednesdayBaseGuestCount: null,
    wednesdayDiscount: null,

    thursdayPrice: null,
    thursdayAdultExtraGuestCharge: null,
    thursdayChildExtraGuestCharge: null,
    thursdayInfantExtraGuestCharge: null,
    thursdayBaseGuestCount: null,
    thursdayDiscount: null,

    fridayPrice: null,
    fridayAdultExtraGuestCharge: null,
    fridayChildExtraGuestCharge: null,
    fridayInfantExtraGuestCharge: null,
    fridayBaseGuestCount: null,
    fridayDiscount: null,

    saturdayPrice: null,
    saturdayAdultExtraGuestCharge: null,
    saturdayChildExtraGuestCharge: null,
    saturdayInfantExtraGuestCharge: null,
    saturdayBaseGuestCount: null,
    saturdayDiscount: null,

    sundayPrice: null,
    sundayAdultExtraGuestCharge: null,
    sundayChildExtraGuestCharge: null,
    sundayInfantExtraGuestCharge: null,
    sundayBaseGuestCount: null,
    sundayDiscount: null,

    daywisePrice: null,
    isDisabled: null,

    bedroomCount: null,
    bathroomCount: null,
    doubleBedCount: null,
    singleBedCount: null,
    mattressCount: null,

    bookingType: null,
    defaultGstPercentage: null,
    checkinTime: null,
    checkoutTime: null,

    latitude: null,
    longtitude: null,
    mapLink: null,

    address: null,
    areaId: null,
    cityId: null,
    stateId: null,
    pincode: null,

    propertyTypeId: null,

    amenities: null,
    activities: null,
  });

  const handleSubmit = async () => {
    const res = await createNewProperty(newProperty);
    if (res) {
      navigate.goBack();
    }
  };

  const dynamicStyles = useMemo<DynamicStyleView>(() => {
    return {
      page: [
        styles.page,
        {
          backgroundColor: colors.background50,
        },
      ],
      scrollview: [styles.scrollview],
    };
  }, [colors]);

  return (
    <ThemedView style={dynamicStyles.page}>
      <Animated.ScrollView style={dynamicStyles.scrollview}>
        <SafeAreaView>
          <PageHeading
            title="Create New Property"
            backButtonCallback={() => router.replace("/?tab=Properties")}
          />
          <View style={styles.container}>
            <ThemedCard style={styles.card}>
              <CardHeading title="Property Name"></CardHeading>
              <Input
                value={newProperty.propertyName}
                updateValue={(d) =>
                  setNewProperty({ ...newProperty, propertyName: d })
                }
              ></Input>
              <CardHeading title="Property Code"></CardHeading>
              <Input
                value={newProperty.propertyCode}
                updateValue={(d) =>
                  setNewProperty({ ...newProperty, propertyCode: d })
                }
              ></Input>
            </ThemedCard>
            <ThemedCard style={styles.card}>
              <CardHeading title="Add Pricing"></CardHeading>
              <PropertyDefaultPricing
                pricing={newProperty}
                setPricing={(val) => setNewProperty({ ...newProperty, ...val })}
              />
            </ThemedCard>
            <ThemedButton title="Save" callback={handleSubmit} />
          </View>
        </SafeAreaView>
      </Animated.ScrollView>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  page: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    width: "100%",
    height: "100%",
  },
  scrollview: { flex: 1 },
  container: {
    display: "flex",
    flexDirection: "column",
    padding: 10,
    gap: 20,
  },
  card: {
    padding: 20,
  },
});

export default NewPropertyScreen;
