import PropertyDetailLayout from "@/components/property/PropertyLayout";
import ThemedButton from "@/components/ThemedButton";
import React, { useEffect, useState } from "react";
import { StyleSheet, View, Text } from "react-native";
import SectionHeading from "@/components/SectionHeading";
import { DefaultPricing, DefaultPricingData } from "@/types";
import PropertyDefaultPricing from "@/components/property/DefaultPricing";
import { useProperties } from "@/store/propertyStore";
import { useLocalSearchParams, useRouter } from "expo-router";
import { usePopup } from "@/store/loadingPopupStore";
import { useCurrentProperty } from "@/hooks/useCurrentProperty";

const DefaultPricingPage = () => {
  const router = useRouter();
  const { updatePropertyDetail } = useProperties();
  const property = useCurrentProperty();
  const [loaded, setLoaded] = useState<boolean>(false);
  const [defaultPricing, setDefaultPricing] = useState<DefaultPricingData>();
  const popup = usePopup();

  const handleSave = async () => {
    if (!defaultPricing) {
      return popup.setError("Error: defaultPricing is null.");
    }
    if (!property) {
      return popup.setError("This property does not exist.");
    }
    await updatePropertyDetail(property.id, defaultPricing);
  };

  const backButtonCallback = () => {
    router.replace(`/property/${property?.id}`);
  };

  useEffect(() => {
    if (property && !loaded) {
      setDefaultPricing({
        weekdayPrice: property.weekdayPrice,
        weekendPrice: property.weekendPrice,
        weekendSaturdayPrice: property.weekendSaturdayPrice,
        mondayPrice: property.mondayPrice,
        tuesdayPrice: property.tuesdayPrice,
        wednesdayPrice: property.wednesdayPrice,
        thursdayPrice: property.thursdayPrice,
        fridayPrice: property.fridayPrice,
        saturdayPrice: property.saturdayPrice,
        sundayPrice: property.sundayPrice,
        daywisePrice: property.daywisePrice,
        weekdayAdultExtraGuestCharge: property.weekdayAdultExtraGuestCharge,
        weekdayChildExtraGuestCharge: property.weekdayChildExtraGuestCharge,
        weekdayInfantExtraGuestCharge: property.weekdayInfantExtraGuestCharge,
        weekdayBaseGuestCount: property.weekdayBaseGuestCount,
        weekdayDiscount: property.weekdayDiscount,
        weekendAdultExtraGuestCharge: property.weekendAdultExtraGuestCharge,
        weekendChildExtraGuestCharge: property.weekendChildExtraGuestCharge,
        weekendInfantExtraGuestCharge: property.weekendInfantExtraGuestCharge,
        weekendBaseGuestCount: property.weekendBaseGuestCount,
        weekendDiscount: property.weekendDiscount,
        weekendSaturdayAdultExtraGuestCharge:
          property.weekendSaturdayAdultExtraGuestCharge,
        weekendSaturdayChildExtraGuestCharge:
          property.weekendSaturdayChildExtraGuestCharge,
        weekendSaturdayInfantExtraGuestCharge:
          property.weekendSaturdayInfantExtraGuestCharge,
        weekendSaturdayBaseGuestCount: property.weekendSaturdayBaseGuestCount,
        weekendSaturdayDiscount: property.weekendSaturdayDiscount,
        mondayAdultExtraGuestCharge: property.mondayAdultExtraGuestCharge,
        mondayChildExtraGuestCharge: property.mondayChildExtraGuestCharge,
        mondayInfantExtraGuestCharge: property.mondayInfantExtraGuestCharge,
        mondayBaseGuestCount: property.mondayBaseGuestCount,
        mondayDiscount: property.mondayDiscount,
        tuesdayAdultExtraGuestCharge: property.tuesdayAdultExtraGuestCharge,
        tuesdayChildExtraGuestCharge: property.tuesdayChildExtraGuestCharge,
        tuesdayInfantExtraGuestCharge: property.tuesdayInfantExtraGuestCharge,
        tuesdayBaseGuestCount: property.tuesdayBaseGuestCount,
        tuesdayDiscount: property.tuesdayDiscount,
        wednesdayAdultExtraGuestCharge: property.wednesdayAdultExtraGuestCharge,
        wednesdayChildExtraGuestCharge: property.wednesdayChildExtraGuestCharge,
        wednesdayInfantExtraGuestCharge:
          property.wednesdayInfantExtraGuestCharge,
        wednesdayBaseGuestCount: property.wednesdayBaseGuestCount,
        wednesdayDiscount: property.wednesdayDiscount,
        thursdayAdultExtraGuestCharge: property.thursdayAdultExtraGuestCharge,
        thursdayChildExtraGuestCharge: property.thursdayChildExtraGuestCharge,
        thursdayInfantExtraGuestCharge: property.thursdayInfantExtraGuestCharge,
        thursdayBaseGuestCount: property.thursdayBaseGuestCount,
        thursdayDiscount: property.thursdayDiscount,
        fridayAdultExtraGuestCharge: property.fridayAdultExtraGuestCharge,
        fridayChildExtraGuestCharge: property.fridayChildExtraGuestCharge,
        fridayInfantExtraGuestCharge: property.fridayInfantExtraGuestCharge,
        fridayBaseGuestCount: property.fridayBaseGuestCount,
        fridayDiscount: property.fridayDiscount,
        saturdayAdultExtraGuestCharge: property.saturdayAdultExtraGuestCharge,
        saturdayChildExtraGuestCharge: property.saturdayChildExtraGuestCharge,
        saturdayInfantExtraGuestCharge: property.saturdayInfantExtraGuestCharge,
        saturdayBaseGuestCount: property.saturdayBaseGuestCount,
        saturdayDiscount: property.saturdayDiscount,
        sundayAdultExtraGuestCharge: property.sundayAdultExtraGuestCharge,
        sundayChildExtraGuestCharge: property.sundayChildExtraGuestCharge,
        sundayInfantExtraGuestCharge: property.sundayInfantExtraGuestCharge,
        sundayBaseGuestCount: property.sundayBaseGuestCount,
        sundayDiscount: property.sundayDiscount,
      });
      setLoaded(true);
    }
  }, [property, loaded]);

  return (
    <PropertyDetailLayout backButtonCallback={backButtonCallback}>
      <View style={styles.page}>
        <SectionHeading title="Default Pricing"></SectionHeading>
        {defaultPricing && (
          <PropertyDefaultPricing
            pricing={defaultPricing}
            setPricing={setDefaultPricing}
          />
        )}
        <ThemedButton title="Save" callback={handleSave} />
      </View>
    </PropertyDetailLayout>
  );
};

const styles = StyleSheet.create({
  page: {
    margin: 20,
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },
  errorText: {
    fontSize: 20,
  },
});

export default DefaultPricingPage;
