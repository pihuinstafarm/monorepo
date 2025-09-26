import GuestCountEditor from "@/components/BookingForm/GuestCountEditor";
import BookingUserCount from "@/components/BookingUserCount";
import CardHeading from "@/components/CardHeading";
import ImageWithOverlay from "@/components/navigation/ImageWithOverlay";
import PropertyCard from "@/components/navigation/PropertyCard";
import PageHeading from "@/components/PageHeading";
import PaymentInvoice from "@/components/PaymentInvoice";
import PaymentView from "@/components/PaymentView";
import SectionHeading from "@/components/SectionHeading";
import ThemedButton from "@/components/ThemedButton";
import { ThemedCard } from "@/components/ThemedCard";
import { ThemedView } from "@/components/ThemedView";
import UserSearchResult from "@/components/UserCard";
import {
  DynamicStyleText,
  DynamicStyleView,
} from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import { useCurrentBooking } from "@/hooks/useCurrentProperty";
import { useBookings } from "@/store/bookingStore";
import { usePopup } from "@/store/loadingPopupStore";
import { useProperties } from "@/store/propertyStore";
import { _BookingData, _PaymentData } from "@/types";
import { Link, useNavigation, useRouter } from "expo-router";
import { DateTime } from "luxon";
import React, { useEffect, useMemo, useState } from "react";
import { usePropertyImage } from "@/hooks/usePropertyImage";
import {
  Animated,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";

interface BookingDetailPageProps {}

const BookingDetailPage = React.memo(({}: BookingDetailPageProps) => {
  const colors = useColors();
  const popup = usePopup();
  const data = useCurrentBooking();
  const { getPaymentsForBooking, editBooking } = useBookings();
  const router = useRouter();
  const { imageUrl } = usePropertyImage(data?.property?.id || null);
  const [payments, setPayments] = useState<_PaymentData[] | null>(null);
  const [editableBooking, setEditableBooking] = useState<{
    adultCount: number;
    childrenCount: number;
    infantCount: number;
    bookingSource: string | null;
  }>({
    adultCount: 1,
    childrenCount: 0,
    infantCount: 0,
    bookingSource: null,
  });
  const [editingGuestCount, setEditingGuestCount] = useState<boolean>(false);

  const handleClickOnEditGuestCount = async () => {
    if (!data?.booking) {
      return popup.setError("Invalid Booking.");
    }
    if (!editableBooking) {
      return popup.setError("Invalid data.");
    }
    if (editingGuestCount) {
      await editBooking(data.booking.id, {
        adultCount: editableBooking.adultCount,
        childrenCount: editableBooking.childrenCount,
        infantCount: editableBooking.infantCount,
        bookingSource: data.booking.bookingSource,
      });
    }
    setEditingGuestCount(!editingGuestCount);
  };

  // AVOID INFINITE RENDERING BUG
  // useEffect(() => {
  //   if (data?.booking) {
  //     getPaymentsForBooking(data.booking.id).then(setPayments);
  //     setEditableBooking({
  //       adultCount: data.booking.adultCount,
  //       childrenCount: data.booking.childrenCount,
  //       infantCount: data.booking.infantCount,
  //       bookingSource: data.booking.bookingSource,
  //     });
  //   } else {
  //     setPayments(null);
  //   }
  // }, [data]);

  useEffect(() => {
    if (!data?.booking) {
      setPayments(null);
      return;
    }
    getPaymentsForBooking(data?.booking.id).then(setPayments);
    setEditableBooking({
      adultCount: data?.booking.adultCount,
      childrenCount: data?.booking.childrenCount,
      infantCount: data?.booking.infantCount,
      bookingSource: data?.booking.bookingSource,
    });
  }, [data?.booking?.id]);
  

  const dynamicStyles = useMemo<DynamicStyleView>(() => {
    return {
      page: [
        styles.page,
        {
          backgroundColor: colors.background50,
        },
      ],
    };
  }, [colors]);

  const dynamicStyleText = useMemo<DynamicStyleText>(() => {
    return {
      editButton: [styles.editButton, { color: colors.info400 }],
    };
  }, [colors]);

  return (
    <ThemedView style={dynamicStyles.page}>
      <SafeAreaView style={styles.scrollview}>
        <PageHeading
          title="View Booking"
          backButtonCallback={() => router.replace("/")}
        ></PageHeading>
        <Animated.ScrollView>
          <View style={styles.container}>
            {data?.property && (
              <View style={styles.rounded}>
                <ImageWithOverlay
                  name={data.property.propertyName}
                  size="small"
                  image={
                    imageUrl 
                      ? { uri: imageUrl }
                      : require("@/assets/images/demo/building1.png")
                  }
                ></ImageWithOverlay>
              </View>
            )}
            <ThemedView style={styles.card}>
              <CardHeading
                title="Guest Count"
                // rightSlot={
                //   editableBooking && (
                //     <Pressable onPress={handleClickOnEditGuestCount}>
                //       <Text style={dynamicStyleText.editButton}>
                //         {editingGuestCount ? "Save" : "Edit"}
                //       </Text>
                //     </Pressable>
                //   )
                // }
              ></CardHeading>
              {editingGuestCount && editableBooking ? (
                <GuestCountEditor
                  guestCount={editableBooking}
                  update={(d) =>
                    editableBooking &&
                    setEditableBooking({ ...editableBooking, ...d })
                  }
                />
              ) : (
                <View style={styles.row}>
                  <View style={styles.guestContainer}>
                    <Text style={styles.title}>Adults</Text>
                    <Text style={styles.subtitle}>
                      {data?.booking?.adultCount}
                    </Text>
                  </View>
                  <View style={styles.guestContainer}>
                    <Text style={styles.title}>Children</Text>
                    <Text style={styles.subtitle}>
                      {data?.booking?.childrenCount}
                    </Text>
                  </View>
                  <View style={styles.guestContainer}>
                    <Text style={styles.title}>Infants</Text>
                    <Text style={styles.subtitle}>
                      {data?.booking?.infantCount}
                    </Text>
                  </View>
                </View>
              )}
            </ThemedView>
            <ThemedView style={styles.card}>
              <View>
                {data?.booking?.customer && (
                  <UserSearchResult data={data.booking.customer} />
                )}
              </View>
            </ThemedView>
            {data?.booking && (
              <ThemedView style={styles.card}>
                <View style={styles.row}>
                  <View style={styles.guestContainer}>
                    <Text style={styles.title}>Checkin</Text>
                    <Text style={styles.subtitle}>
                      {DateTime.fromSQL(
                        data.booking.checkinDate
                      ).toLocaleString()}
                    </Text>
                  </View>
                  <View style={styles.guestContainer}>
                    <Text style={styles.title}>Checkout</Text>
                    <Text style={styles.subtitle}>
                      {DateTime.fromSQL(
                        data.booking.checkoutDate
                      ).toLocaleString()}
                    </Text>
                  </View>
                </View>
              </ThemedView>
            )}
            {data?.booking && (
              <ThemedView style={styles.card}>
                <CardHeading
                  title="Booking Invoice"
                  rightSlot={
                    data?.booking && (
                      <Link href={`/booking/${data.booking.id}/edit-invoice`}>
                        <Text style={dynamicStyleText.editButton}>Edit</Text>
                      </Link>
                    )
                  }
                />
                <PaymentInvoice booking={data.booking} />
              </ThemedView>
            )}
            {payments && (
              <ThemedCard style={styles.card}>
                <CardHeading
                  title="Payments"
                  rightSlot={
                    data?.booking && (
                      <Link href={`/booking/${data.booking.id}/edit-payments`}>
                        <Text style={dynamicStyleText.editButton}>Edit</Text>
                      </Link>
                    )
                  }
                ></CardHeading>
                {payments.length ? (
                  payments.map((p) => <PaymentView key={p.id} payment={p} />)
                ) : (
                  <Text>There are no payments.</Text>
                )}
              </ThemedCard>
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
    paddingHorizontal: 15,
  },
  rounded: {
    borderRadius: 20,
    overflow: "hidden",
  },
  guestContainer: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
    flex: 1,
  },
  row: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignContent: "center",
    gap: 10,
  },
  card: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    borderRadius: 20,
    overflow: "hidden",
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: "white",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 16,
    fontWeight: 400,
  },
  heading: {
    marginBottom: 10,
  },
  editButton: {
    fontSize: 12,
  },
});

export default BookingDetailPage;
