import { View, Text, StyleSheet, TouchableOpacity, Pressable } from "react-native";
import { Linking, Share } from "react-native";
import { DateTime } from "luxon";
import React, { useEffect, useState } from "react";
import { ThemedCard } from "@/components/ThemedCard";
import { BookingData } from "@/types";
import { Colors } from "@/constants/Colors";
import { Feather, FontAwesome, MaterialIcons } from "@expo/vector-icons";
import { Link } from "expo-router";
import { useBookings } from "@/store/bookingStore";


interface DetailedBookingCardProps {
  booking: BookingData;
}

const formatDate = (date: string) => {
  return DateTime.fromSQL(date).toLocaleString(DateTime.DATE_MED);
};

const DetailedBookingCard = ({ booking }: DetailedBookingCardProps) => {
  const { getPaymentsForBooking } = useBookings();
  const [paidAmount, setPaidAmount] = useState(0);

  const propertyName = booking.property?.propertyName ?? "Unknown Property";
  const customerName =
    booking.customer && booking.customer?.firstName
      ? `${booking.customer?.firstName} ${booking.customer?.lastName}`
      : "--- ---";

  const totalAmount =
    booking.rentalCharge +
    booking.extraGuestCharge +
    booking.gstAmount -
    booking.totalDiscount;

  const balance = totalAmount - paidAmount;

  const guestCount =
    booking.adultCount + booking.childrenCount + booking.infantCount;

  const bookingSource = booking.bookingSource ?? "N/A";
  const gatheringType = "Friends";

  const phoneNumber = booking.customer?.mobileNumber ?? "911234567890"; // fallback


  const handleCall = () => {
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const handleWhatsApp = () => {
    const message = `Hello ${customerName}, this is regarding your booking at ${propertyName}`;
    Linking.openURL(
      `whatsapp://send?phone=${phoneNumber}&text=${encodeURIComponent(message)}`
    );
  };

  const handleShare = async () => {
    const message = `
    Booking Details:
    - Guest: ${customerName}
    - Stay: ${formatDate(booking.checkinDate)} - ${formatDate(booking.checkoutDate)}
    - Property: ${propertyName}
    - Total: ₹${totalAmount.toLocaleString()}
    - Paid: ₹${paidAmount.toLocaleString()}
    - Balance: ₹${balance.toLocaleString()}
    - Guests: ${guestCount}
    - Source: ${bookingSource}
    - Type: ${gatheringType}
        `;
    await Share.share({ message });
  };

  const getArrivalStatus = (checkinDate: string, checkoutDate: string): string => {
    const today = new Date();
    const checkin = new Date(checkinDate);
    const checkout = new Date(checkoutDate);

    const isToday = checkin.toDateString() === today.toDateString();
    const isTomorrow = checkin.toDateString() === new Date(today.setDate(today.getDate() + 1)).toDateString();
    const isCurrentlyHosting = today >= checkin && today <= checkout;
    const isPast = today > checkout;

    if (isToday) return "Arriving Today";
    if (isTomorrow) return "Arriving Tomorrow";
    if (isCurrentlyHosting) return "Currently Hosting";
    if (isPast) return "Already Departed";

    return "Upcoming Stay";
  };

  // FOR NOW
  // useEffect(() => {
  //   const fetchPayments = async () => {
  //     const payments = await getPaymentsForBooking(booking.id);
  //     if (payments && payments.length > 0) {
  //       const totalPaid = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  //       setPaidAmount(totalPaid);
  //     }
  //   };

  //   fetchPayments();
  // }, [booking.id]);



  return (
    <ThemedCard style={styles.card}>
      <Link href={`/booking/${booking.id}`} asChild>
        <Pressable>
          <View>
            <View style={styles.topPart}>
              <Text style={styles.arrivalContainer}>
                <Text style={styles.arrivalStatus}>
                  {getArrivalStatus(booking.checkinDate, booking.checkoutDate)}
                </Text>
                <Text style={styles.arrivalProperty}>  @ {propertyName}</Text>
              </Text>

              <View style={styles.dateRow}>
                <View style={styles.dateColumn}>
                  <Text style={styles.dateLabel}>Check-in</Text>
                  <Text style={styles.dateValue}>
                    {formatDate(booking.checkinDate)}
                  </Text>
                </View>

                <Text style={styles.dash}>—</Text>

                <View style={styles.dateColumn}>
                  <Text style={styles.dateLabel}>Check-out</Text>
                  <Text style={styles.dateValue}>
                    {formatDate(booking.checkoutDate)}
                  </Text>
                </View>
              </View>
            </View>

            <Text style={styles.bookedBy}>
              <Text style={styles.spanbookedBy}>Booked by :</Text>
              <Text style={styles.customerName}> {customerName}</Text>
            </Text>

            <View style={styles.infoRow}>
              <View style={styles.infoBox}>
                <Text style={styles.infoLabel}>Total Amount</Text>
                <Text style={styles.infoValue}>
                  ₹{totalAmount.toLocaleString()}
                </Text>
              </View>
              <View style={styles.infoBox}>
                <Text style={styles.infoLabel}>Paid</Text>
                <Text style={styles.infoValue}>
                  ₹{paidAmount.toLocaleString()}
                </Text>
              </View>
              <View style={styles.infoBox}>
                <Text style={styles.infoLabel}>Balance</Text>
                <Text style={styles.infoValue}>
                  ₹{balance.toLocaleString()}
                </Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoBox}>
                <Text style={styles.infoLabel}>Source</Text>
                <Text style={styles.infoValue}>{bookingSource}</Text>
              </View>
              <View style={styles.infoBox}>
                <Text style={styles.infoLabel}>Guests</Text>
                <Text style={styles.infoValue}>{guestCount}</Text>
              </View>
              <View style={styles.infoBox}>
                <Text style={styles.infoLabel}>Type</Text>
                <Text style={styles.infoValue}>{gatheringType}</Text>
              </View>
            </View>
          </View>
        </Pressable>
      </Link>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.button} onPress={handleCall}>
          <Feather name="phone" size={24} color={Colors.light.info500} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={handleWhatsApp}>
          <FontAwesome name="whatsapp" size={28} color="#25D366" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={handleShare}>
          <Feather name="share-2" size={24} color={Colors.light.black} />
        </TouchableOpacity>
      </View>
    </ThemedCard>
  );

};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.light.background,
    padding: 16,//desing 1
    gap: 10,
    borderWidth: 1,//desing 2 1
    // borderColor: Colors.light.tertiary400,//desing 2 1
    borderColor: Colors.light.black,//desing 2 1
    borderRadius: 20,
    width: "100%",
  },
  topPart: {
    // backgroundColor: Colors.light.tertiary400,//desing 2
    // borderTopStartRadius: 20,//desing 2
    // borderTopEndRadius: 20,//desing 2
  },
  // arrivalHeading: {
  //     color: Colors.light.tertiary400,
  //     fontWeight: "bold",
  //     fontSize: 18,
  //     textAlign: "center",
  //     marginBottom: 20,
  // },
  arrivalContainer: {
    color: Colors.light.tertiary400,// design 1
    // color: Colors.light.black,// design 2
    textAlign: "center",
    marginBottom: 20,
    marginTop: 20,// desing 2
  },

  arrivalStatus: {
    fontWeight: "600",
    fontSize: 16,
  },

  arrivalProperty: {
    fontWeight: "bold",
    fontSize: 16,
  },

  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 35,
    marginBottom: 4,
  },
  dateColumn: {
    alignItems: "center",
  },
  dateLabel: {
    fontSize: 16,
    fontWeight: "bold",
    // color: "#888",
    marginBottom: 2,
  },
  dateValue: {
    fontSize: 15,
    // fontWeight: "bold",
    fontWeight: "500",
  },
  dash: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#555",
  },
  bookedBy: {
    textAlign: "center",
    marginBottom: 20,
    marginTop: 10,
  },
  spanbookedBy: {
    fontSize: 14,
    fontWeight: "500",
  },
  customerName: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    // marginHorizontal:16//desing 2
  },
  infoBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  infoLabel: {
    fontSize: 12,
    // fontWeight: "bold",
    fontWeight: 500,
    color: "#888",
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: 400,
  },

  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 10,
    // marginHorizontal:16,//desing 2
    marginBottom: 10,//desing 2 1
  },
  button: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: "#aaa",
  },
  // buttonText: {
  //     textAlign: "center",
  //     fontSize: 13,
  //     fontWeight: "500",
  // },
});


export default DetailedBookingCard;
