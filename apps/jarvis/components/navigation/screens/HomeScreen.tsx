import React, { useState } from "react";
import { StyleSheet } from "react-native";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { ThemedView } from "@/components/ThemedView";
import { useContext, useMemo } from "react";
import { useColors } from "@/hooks/useColorScheme";
import { WelcomeHeader } from "@/components/navigation/WelcomeHeader";
import { DynamicStyleView } from "@/constants/DynamicStyle.types";
import BookingCard from "../BookingCard";
import { useBookings } from "@/store/bookingStore";
import SectionHeading from "@/components/SectionHeading";
import { ThemedCard } from "@/components/ThemedCard";
import { Link } from "expo-router";
import { DateTime } from "luxon";
import DetailedBookingCard from "@/components/navigation/DetailedBookingCard";
import { Colors } from "@/constants/Colors";

const HomeScreen = React.memo(() => {
  const colors = useColors();
  const { getBookingsWithinDates, getCurrentBookings,
    bookings, arrivingShortlyBookings, currentlyHostingBookings, pastBookings
  } = useBookings();
  // const upcomingBookings = getBookingsWithinDates(DateTime.now().toSQL(), null);

  const [selectedBookingType, setSelectedBookingType] = useState<"all" | "arriving" | "hosting" | "past">("arriving");
  const bookingsToShow =
    selectedBookingType === "all"
      ? bookings
      : selectedBookingType === "arriving"
        ? arrivingShortlyBookings
        : selectedBookingType === "hosting"
          ? currentlyHostingBookings
          : pastBookings;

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

  return (

    <ThemedView style={dynamicStyles.page}>
      <WelcomeHeader />

      <View style={styles.tabsContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContainer}
        >
          <TouchableOpacity
            style={[
              styles.filterButton,
              selectedBookingType === "all" && styles.selectedFilterButton,
            ]}
            onPress={() => setSelectedBookingType("all")}
          >
            <Text
              style={[
                styles.filterText,
                selectedBookingType === "all" && styles.selectedFilterText,
              ]}
            >
              All Bookings
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              selectedBookingType === "arriving" && styles.selectedFilterButton,
            ]}
            onPress={() => setSelectedBookingType("arriving")}
          >
            <Text
              style={[
                styles.filterText,
                selectedBookingType === "arriving" && styles.selectedFilterText,
              ]}
            >
              Arriving Shortly
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              selectedBookingType === "hosting" && styles.selectedFilterButton,
            ]}
            onPress={() => setSelectedBookingType("hosting")}
          >
            <Text
              style={[
                styles.filterText,
                selectedBookingType === "hosting" && styles.selectedFilterText,
              ]}
            >
              Currently Hosting
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              selectedBookingType === "past" && styles.selectedFilterButton,
            ]}
            onPress={() => setSelectedBookingType("past")}
          >
            <Text
              style={[
                styles.filterText,
                selectedBookingType === "past" && styles.selectedFilterText,
              ]}
            >
              Past Bookings
            </Text>
          </TouchableOpacity>
        </ScrollView>

      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {bookingsToShow.length > 0 ? (
          bookingsToShow.map((b) => (
            // <Link key={b.id} href={`/booking/${b.id}`} push>
              <DetailedBookingCard key={b.id} booking={b} />
            // </Link>
          ))
        ) : (
          <Text style={styles.noBookingsText}>
            {selectedBookingType === "all"
              ? "No bookings available."
              : selectedBookingType === "arriving"
                ? "No upcoming bookings."
                : selectedBookingType === "hosting"
                  ? "No guests currently being hosted."
                  : "No past bookings."}
          </Text>
        )}
      </ScrollView>
    </ThemedView>
  );
});

const styles = StyleSheet.create({
  page: {
    padding: 16,
    flex: 1,
  },
  tabsContainer: {
    position: "sticky",
    top: 0,
    zIndex: 1000000,
    backgroundColor: Colors.light.background50,
    marginBottom: 12,
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: "#000000",
  },
  filtersContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  selectedFilterButton: {
    backgroundColor: "#000",
    borderColor: "#000",
  },
  selectedFilterText: {
    color: "#fff",
    fontWeight: "bold",
  },
  filterButton: {
    paddingVertical: 0,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    height: 30,
  },
  filterText: {
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 14, // match fontSize exactly to remove extra space
    marginVertical: 0,
    paddingVertical: 0,
  },
  container: {
    // padding: 20,
    paddingBottom: 20,
    gap: 10,
  },
  noBookingsText: {
    marginTop: 40,
    fontSize: 16,
    textAlign: "center",
    color: "#888",
  },
});


// <ThemedView style={dynamicStyles.page}>
//   <WelcomeHeader />
//   <View style={styles.container}>
//     <SectionHeading
//       title="Your Rentals Today"
//       count={bookingsToday.length}
//     ></SectionHeading>
//     {bookingsToday.length ? (
//       bookingsToday.map((b) => (
//         <Link href={`/booking/${b.id}`} push>
//           <BookingCard booking={b} />
//         </Link>
//       ))
//     ) : (
//       <ThemedCard>
//         <Text style={styles.content}>You have no bookings today.</Text>
//       </ThemedCard>
//     )}
//     <SectionHeading
//       title="Upcoming Bookings"
//       count={upcomingBookings.length}
//     ></SectionHeading>
//     {upcomingBookings.length ? (
//       upcomingBookings.map((b) => (
//         <Link href={`/booking/${b.id}`} push>
//           <BookingCard booking={b} />
//         </Link>
//       ))
//     ) : (
//       <ThemedCard>
//         <Text style={styles.content}>You have no upcoming bookings.</Text>
//       </ThemedCard>
//     )}
//   </View>
// </ThemedView>


// const styles = StyleSheet.create({
//   page: {
//     width: "100%",
//   },
//   stepContainer: {
//     gap: 8,
//     marginBottom: 8,
//   },
//   container: {
//     width: "100%",
//     paddingLeft: 20,
//     paddingRight: 20,
//     paddingTop: 10,
//     paddingBottom: 10,
//     display: "flex",
//     flexDirection: "column",
//     gap: 10,
//   },
//   content: {
//     padding: 20,
//   },
// });


export default HomeScreen;
