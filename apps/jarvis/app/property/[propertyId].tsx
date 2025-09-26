import React, { useEffect, useMemo, useState } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import SectionHeading from "@/components/SectionHeading";
import CurrentResident from "@/components/property/CurrentResident";
import ActionList, { ActionListProps } from "@/components/ActionList";
import PropertyDetailLayout from "@/components/property/PropertyLayout";
import { useCurrentProperty } from "@/hooks/useCurrentProperty";
import { useBookings } from "@/store/bookingStore";

interface PropertyDetailPageProps {}

const PropertyDetailPage = React.memo(({}: PropertyDetailPageProps) => {
  const router = useRouter();
  const property = useCurrentProperty();
  const { getCurrentBookings } = useBookings();

  const currentBookings = getCurrentBookings(property?.id);

  const menuOptions = useMemo<ActionListProps[]>(() => {
    return [
      {
        heading: "Property Detail",
        items: [
          {
            itemHeading: "Edit Property Details",
            callback: () => {
              router.push(`/property/${property?.id}/edit`);
            },
          },
          {
            itemHeading: "Edit Room Detail",
            callback: () => {
              router.push(`/property/${property?.id}/room-detail`);
            },
          },
          {
            itemHeading: "Edit Property Images",
            callback: () => {
              router.push(`/property/${property?.id}/images`);
            },
          },
        ],
      },
      {
        heading: "Pricing",
        items: [
          {
            itemHeading: "Manage Default Pricing",
            callback: () => {
              router.push(`/property/${property?.id}/default-pricing`);
            },
          },
          {
            itemHeading: "Pricing Calendar",
            callback: () => {
              router.push(`/property/${property?.id}/pricing-calendar`);
            },
          },
          // {
          //   itemHeading: "Manage Custom Fees",
          //   callback: () => {
          //     router.push(`/property/${property?.id}/custom-fees`);
          //   },
          // },
          // {
          //   itemHeading: "GST Options",
          //   callback: () => {
          //     router.push(`/property/${property?.id}/gst-options`);
          //   },
          // },
          // {
          //   itemHeading: "Manage Discounts and Promotions",
          //   callback: () => {},
          // },
        ],
      },
      {
        heading: "Discount",
        items: [
          {
            itemHeading: "Manage Discount Plans",
            callback: () => {
              router.push(`/property/${property?.id}/discount-plans`);
            },
          },
        ],
      },
      {
        heading: "Coupons",
        items: [
          {
            itemHeading: "Manage Coupons",
            callback: () => {
              router.push(`/property/${property?.id}/coupons`);
            },
          },
        ],
      },
      {
        heading: "Calendar",
        items: [
          {
            itemHeading: "Block Dates",
            callback: () => {
              router.push(`/property/${property?.id}/block-dates`);
            },
          },
        ],
      },
      {
        heading: "People",
        items: [
          {
            itemHeading: "Your Customers",
            callback: () => {},
          },
          {
            itemHeading: "Property Owners",
            callback: () => {
              router.push(`/property/${property?.id}/owners`);
            },
          },
          {
            itemHeading: "Property Managers",
            callback: () => {
              router.push(`/property/${property?.id}/managers`);
            },
          },
          {
            itemHeading: "Property Caretakers",
            callback: () => {
              router.push(`/property/${property?.id}/caretakers`);
            },
          },
        ],
      },
    ];
  }, [router, property]);

  return (
    <PropertyDetailLayout
      backButtonCallback={() => router.replace("/?tab=Properties")}
    >
      <View style={styles.container}>
        {currentBookings.length > 0 ? (
          <SectionHeading
            count={currentBookings.length}
            title="Current Residents"
          ></SectionHeading>
        ) : null}
        {currentBookings.map((b) => (
          <CurrentResident booking={b} key={b.id} />
        ))}
        {menuOptions.map((m) => (
          <ActionList heading={m.heading} items={m.items} key={m.heading} />
        ))}
      </View>
    </PropertyDetailLayout>
  );
});

const styles = StyleSheet.create({
  container: {
    padding: 20,
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
});

export default PropertyDetailPage;
