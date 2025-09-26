import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import UserAvatar from "./UserAvatar";
import { BookingData } from "@/types";

interface BookingUserCountProps {
  booking: BookingData;
}

export default function BookingUserCount({ booking }: BookingUserCountProps) {
  const customerName =
    booking.customer && booking.customer?.firstName
      ? `${booking.customer?.firstName} ${booking.customer?.lastName}`
      : "--- ---";

  const adultCountString =
    booking.adultCount > 1 &&
    `${booking.adultCount - 1} Adult${booking.adultCount > 2 ? "s" : ""}`;
  const childrenCountString =
    booking.childrenCount > 0 &&
    `${booking.childrenCount} Child${booking.childrenCount > 1 ? "ren" : ""}`;
  const infantCountString =
    booking.infantCount > 0 &&
    `${booking.infantCount} Infant${booking.infantCount > 1 ? "s" : ""}`;

  const userCountString = [
    adultCountString,
    childrenCountString,
    infantCountString,
  ]
    .filter((x) => x)
    .join(", ");

  return (
    <View style={styles.container}>
      <UserAvatar image={require("@/assets/images/demo/user.png")} />
      <View style={styles.contentContainer}>
        <Text style={styles.nameText}>{customerName}</Text>
        <Text style={styles.guestCountText}>
          {userCountString && "+ "}
          {userCountString}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "row",
    padding: 5,
    gap: 10,
  },
  imageContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: 48,
    height: 48,
    borderRadius: 100,
  },
  contentContainer: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },
  nameText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  guestCountText: {
    fontSize: 14,
  },
});
