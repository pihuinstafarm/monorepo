import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColorScheme";
import BookingUserCount from "../BookingUserCount";
import { ThemedCard } from "../ThemedCard";
import { Ionicon } from "../icons/Ionicon";
import SectionHeading from "../SectionHeading";
import ImageWithOverlay from "./ImageWithOverlay";
import { useBookings } from "@/store/bookingStore";
import { DateTime } from "luxon";
import { useProperties } from "@/store/propertyStore";
import { BookingData } from "@/types";
import { usePropertyImage } from "@/hooks/usePropertyImage";

const formatDate = (date: string) => {
  return DateTime.fromSQL(date).toLocaleString(DateTime.DATE_MED);
};

interface BookingCardProps {
  booking: BookingData;
}

const BookingCard = ({ booking }: BookingCardProps) => {
  const colors = useColors();
  const { getProperty } = useProperties();

  const property = getProperty(booking.propertyId);
  const { imageUrl } = usePropertyImage(property?.id || null);

  if (property) {
    return (
      <ThemedCard style={styles.card}>
        <ImageWithOverlay
          name={property.propertyName}
          size="small"
          image={
            imageUrl 
              ? { uri: imageUrl }
              : require("@/assets/images/demo/building1.png")
          }
        ></ImageWithOverlay>
        <View style={styles.bottomContent}>
          <BookingUserCount booking={booking} />
          <View style={styles.row} className="bg-red-400">
            <Ionicon
              name="calendar-clear"
              size={22}
              style={{ color: colors.black }}
            />
            <Text>
              {formatDate(booking.checkinDate)} -{" "}
              {formatDate(booking.checkoutDate)}
            </Text>
          </View>
        </View>
      </ThemedCard>
    );
  } else {
    return (
      <ThemedCard style={styles.card}>
        <View style={styles.bottomContent}>
          <BookingUserCount booking={booking} />
          <View style={styles.row} className="bg-red-400">
            <Ionicon
              name="calendar-clear"
              size={22}
              style={{ color: colors.black }}
            />
            <Text>
              {formatDate(booking.checkinDate)} -{" "}
              {formatDate(booking.checkoutDate)}
            </Text>
          </View>
        </View>
      </ThemedCard>
    );
  }
};

const styles = StyleSheet.create({
  row: {
    padding: 5,
    display: "flex",
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  card: {
    borderRadius: 20,
    overflow: "hidden",
  },
  bottomContent: {
    padding: 20,
    paddingTop: 0,
  },
});

export default BookingCard;
