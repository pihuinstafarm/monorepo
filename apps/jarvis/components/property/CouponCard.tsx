import React from "react";
import { StyleSheet, View, Text, Pressable } from "react-native";
import { ThemedCard } from "@/components/ThemedCard";
import { Badge } from "@/components/Badge";
import { Ionicon } from "@/components/icons/Ionicon";
import { PropertyCouponWithDetailsData } from "@/types";

interface CouponCardProps {
  coupon: PropertyCouponWithDetailsData;
  onDeleteCoupon: (couponId: string) => Promise<void>;
  onPress: (coupon: PropertyCouponWithDetailsData) => void;
}

const CouponCard: React.FC<CouponCardProps> = ({
  coupon,
  onDeleteCoupon,
  onPress,
}) => {
  const formatDiscount = () => {
    if (coupon.coupon.discountPercentage) {
      return `${coupon.coupon.discountPercentage}% off`;
    }
    if (coupon.coupon.flatDiscount) {
      return `₹${coupon.coupon.flatDiscount} off`;
    }
    return "No discount";
  };

  return (
    <Pressable onPress={() => onPress(coupon)}>
      <ThemedCard style={styles.card}>
        <View style={styles.couponHeader}>
          <View style={styles.couponInfo}>
            <Text style={styles.couponName}>{coupon.coupon.name}</Text>
            <Text style={styles.couponCode}>Code: {coupon.coupon.code}</Text>
            <Text style={styles.couponDiscount}>{formatDiscount()}</Text>
            <View style={styles.couponStatus}>
              {coupon.coupon.isActive && coupon.allowed ? (
                <Badge text="Active" type="success" />
              ) : (
                <Badge text="Inactive" type="error" />
              )}
              <Text style={styles.usageText}>
                {coupon.coupon.usedCount}/{coupon.coupon.maxUses} used
              </Text>
            </View>
          </View>
          <View style={styles.couponActions}>
            <Pressable onPress={() => onDeleteCoupon(coupon.couponId)}>
              <View style={styles.deleteIconContainer}>
                <Ionicon size={16} name="trash" color={"#FFFFFF"} />
              </View>
            </Pressable>
          </View>
        </View>
      </ThemedCard>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 12,
    padding: 16,
  },
  couponHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  couponInfo: {
    flex: 1,
  },
  couponName: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
    color: "#333",
  },
  couponCode: {
    fontSize: 14,
    fontWeight: "600",
    color: "#007AFF",
    marginBottom: 4,
  },
  couponDiscount: {
    fontSize: 14,
    color: "#28A745",
    fontWeight: "500",
    marginBottom: 8,
  },
  couponStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  usageText: {
    fontSize: 12,
    color: "#6C757D",
  },
  couponActions: {
    flexDirection: "row",
    gap: 8,
  },
  deleteIconContainer: {
    backgroundColor: "#FF3B30",
    borderRadius: 20,
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default CouponCard;
