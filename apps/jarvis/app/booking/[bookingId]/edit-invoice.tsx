import InvoiceEditor from "@/components/BookingForm/InvoiceEditor";
import ImageWithOverlay from "@/components/navigation/ImageWithOverlay";
import PageHeading from "@/components/PageHeading";
import ThemedButton from "@/components/ThemedButton";
import { ThemedView } from "@/components/ThemedView";
import { DynamicStyleView } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import { useCurrentBooking } from "@/hooks/useCurrentProperty";
import { useBookings } from "@/store/bookingStore";
import { usePopup } from "@/store/loadingPopupStore";
import { useProperties } from "@/store/propertyStore";
import { _BookingData, Charge, NewBookingData } from "@/types";
import { router, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { SafeAreaView, Animated, View, StyleSheet, Text } from "react-native";
import { usePropertyImage } from "@/hooks/usePropertyImage";

interface BookingEditInvoiceProps {
  charges: Charge[];
  update: (data: Charge[]) => void;
}

const BookingEditInvoice = React.memo(({}: BookingEditInvoiceProps) => {
  const colors = useColors();
  const context = useCurrentBooking();
  const [data, setData] = useState<Partial<_BookingData>>({});
  const popup = usePopup();
  const router = useRouter();
  const { editBooking } = useBookings();
  const { imageUrl } = usePropertyImage(context?.property?.id || null);

  const handleSubmit = async () => {
    if (!context?.booking) {
      return popup.setError("Invalid Booking.");
    }
    const res = await editBooking(context.booking.id, data);
    if (res) {
      router.replace(`/booking/${context.booking.id}`);
    }
  };

  const dynamicStyles = useMemo<DynamicStyleView>(
    () => ({
      page: [
        styles.page,
        {
          backgroundColor: colors.background50,
        },
      ],
    }),
    [colors]
  );

  return (
    <ThemedView style={dynamicStyles.page}>
      <SafeAreaView style={styles.scrollview}>
        <PageHeading
          title="Edit Invoice"
          backButtonCallback={() =>
            context?.booking &&
            router.replace(data ? `/booking/${context.booking.id}` : "/")
          }
        ></PageHeading>
        <Animated.ScrollView>
          <View style={styles.container}>
            {context?.property && (
              <View style={styles.rounded}>
                <ImageWithOverlay
                  name={context.property.propertyName}
                  size="small"
                  image={
                    imageUrl 
                      ? { uri: imageUrl }
                      : require("@/assets/images/demo/building1.png")
                  }
                ></ImageWithOverlay>
              </View>
            )}
            {context?.booking ? (
              <>
                <InvoiceEditor
                  booking={{ ...context.booking, ...data }}
                  update={setData}
                />
                <ThemedButton
                  title="Save"
                  callback={handleSubmit}
                ></ThemedButton>
              </>
            ) : (
              <Text>Invalid Booking</Text>
            )}
          </View>
        </Animated.ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
});

const styles = StyleSheet.create({
  page: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    width: "100%",
    height: "100%",
  },
  scrollview: {
    flex: 1,
    marginBottom: 20,
  },
  container: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    paddingHorizontal: 10,
  },
  rounded: {
    borderRadius: 20,
    overflow: "hidden",
  },
});

export default BookingEditInvoice;
