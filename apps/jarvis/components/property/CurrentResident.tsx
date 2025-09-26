import React, { useMemo } from "react";
import { ImageSourcePropType, StyleSheet, View, Text } from "react-native";
import { ThemedCard } from "../ThemedCard";
import UserAvatar from "../UserAvatar";
import { DateTime } from "luxon";
import { useColors } from "@/hooks/useColorScheme";
import { DynamicStyleText } from "@/constants/DynamicStyle.types";
import { BookingData } from "@/types";

interface CurrentResidentProps {
  booking: BookingData;
}

const CurrentResident = React.memo(({ booking }: CurrentResidentProps) => {
  const colors = useColors();
  const formattedCheckoutDate = useMemo(() => {
    if (!booking.checkoutDate) return null;
    return DateTime.fromSQL(booking.checkoutDate).toFormat("LLL dd, t");
  }, [booking.checkoutDate]);

  const formattedGuestCount = useMemo(() => {
    const t = [];
    if (booking.adultCount > 1)
      t.push(
        `${booking.adultCount - 1} Adult${booking.adultCount > 2 ? "s" : ""}`
      );
    if (booking.childrenCount > 0)
      t.push(
        booking.childrenCount > 1
          ? "1 Child"
          : `${booking.childrenCount} Children`
      );
    return t.length ? `+ ${t.join(", ")}` : null;
  }, [booking.adultCount, booking.childrenCount]);

  const dynamicStyleText = useMemo<DynamicStyleText>(() => {
    return {
      subheading: {
        color: colors.secondary400,
      },
    };
  }, [colors]);

  if (!booking.customer) {
    return null;
  }

  return (
    <ThemedCard style={styles.container}>
      <UserAvatar image={require("@/assets/images/demo/user.png")} />
      <View style={styles.rightContainer}>
        <View style={styles.headingContainer}>
          <Text
            style={styles.heading}
          >{`${booking.customer.firstName} ${booking.customer.lastName}`}</Text>
          {booking.adultCount + booking.childrenCount > 1 && (
            <Text style={styles.subheading}>{formattedGuestCount}</Text>
          )}
        </View>
        <Text style={styles.subheading}>
          Checkout scheduled at {formattedCheckoutDate}
        </Text>
      </View>
    </ThemedCard>
  );
});

const styles = StyleSheet.create({
  container: {
    padding: 10,
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  rightContainer: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
    flexGrow: 1,
  },
  heading: {
    fontSize: 16,
    fontWeight: "bold",
  },
  subheading: {
    fontSize: 12,
  },
  headingContainer: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
});

export default CurrentResident;
