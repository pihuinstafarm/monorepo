import CardHeading from "@/components/CardHeading";
import SectionHeading from "@/components/SectionHeading";
import ThemedButton from "@/components/ThemedButton";
import { ThemedCard } from "@/components/ThemedCard";
import { ThemedView } from "@/components/ThemedView";
import { usePopup } from "@/store/loadingPopupStore";
import { useRouter, useFocusEffect } from "expo-router";
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { StyleSheet, View, Text, Pressable, ScrollView } from "react-native";
import { CouponData } from "@/types";
import { FontAwesomeIcon } from "@/components/icons/FontAwesomeIcon";
import { Ionicon } from "@/components/icons/Ionicon";
import Input from "@/components/input/Input";
import LoadingIcon from "@/components/icons/LoadingIcon";
import { Badge } from "@/components/Badge";
import { useUser } from "@/store/userStore.web";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColorScheme";
import PageHeading from "@/components/PageHeading";
import { CouponController } from "@/api/coupon";

const UserCouponsPage = () => {
  const router = useRouter();
  const popup = usePopup();
  const colors = useColors();
  const { user } = useUser();
  // Use CouponController directly to avoid hook conflicts
  const couponController = new CouponController();

  const [loading, setLoading] = useState(false);
  const [coupons, setCoupons] = useState<CouponData[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Form states for creating new coupon
  const [couponName, setCouponName] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [discountPercentage, setDiscountPercentage] = useState("");
  const [flatDiscount, setFlatDiscount] = useState("");
  const [minBookingAmount, setMinBookingAmount] = useState("0");
  const [maxDiscountAmount, setMaxDiscountAmount] = useState("0");
  const [maxUses, setMaxUses] = useState("1");
  const [isActive, setIsActive] = useState(true);

  const handleDeleteCoupon = async (couponId: string) => {
    popup.setConfirm("Do you want to delete this coupon permanently?", async () => {
      try {
        await couponController.deleteCouponDb(couponId);
        await loadCoupons();
        popup.setSuccess("Coupon deleted successfully");
      } catch (error) {
        popup.setError("Failed to delete coupon");
      }
    });
  };

  const handleCouponPress = (coupon: CouponData) => {
    router.push(`/user/coupon/${coupon.id}`);
  };

  const handleCreateCoupon = async () => {
    if (!couponName.trim()) {
      return popup.setError("Please enter a coupon name");
    }
    if (!couponCode.trim()) {
      return popup.setError("Please enter a coupon code");
    }
    if (!discountPercentage && !flatDiscount) {
      return popup.setError("Please enter either discount percentage or flat discount");
    }
    if (discountPercentage && flatDiscount) {
      return popup.setError("Please enter either discount percentage or flat discount, not both");
    }

    setLoading(true);

    const couponSuccess = await couponController.createCouponDb(
      couponName.trim(),
      couponCode.trim().toUpperCase(),
      discountPercentage ? parseFloat(discountPercentage) : undefined,
      flatDiscount ? parseFloat(flatDiscount) : undefined,
      parseFloat(minBookingAmount),
      parseFloat(maxDiscountAmount),
      undefined, // applicableDays
      isActive,
      parseInt(maxUses)
    );

    if (couponSuccess) {
      // Reset form
      setCouponName("");
      setCouponCode("");
      setDiscountPercentage("");
      setFlatDiscount("");
      setMinBookingAmount("0");
      setMaxDiscountAmount("0");
      setMaxUses("1");
      setIsActive(true);
      setShowCreateForm(false);
      await loadCoupons();
    }

    setLoading(false);
  };

  const loadCoupons = async () => {
    try {
      if (!user?.id) {
        popup.setError("User not found");
        setCoupons([]);
        return;
      }
      // Get user-specific coupons
      const userCoupons = await couponController.getUserCouponsDb(user.id);
      setCoupons(userCoupons);
    } catch (error) {
      popup.setError("Failed to load coupons");
      setCoupons([]);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadCoupons();
    }, [])
  );

  const dynamicStyles = useMemo(() => {
    return {
      page: [
        styles.page,
        {
          backgroundColor: colors.background50,
        },
      ],
    };
  }, [colors]);

  const backButtonCallback = () => {
    router.replace(`/?tab=Profile`);
  };

  return (
    <ThemedView style={dynamicStyles.page}>
      <ScrollView style={styles.container}>
        <PageHeading title="Profile" backButtonCallback={backButtonCallback} />
        <View style={styles.header}>
          <SectionHeading title="All Coupons" />
          <View style={styles.headerActions}>
            <Pressable
              style={styles.addButton}
              onPress={() => setShowCreateForm(!showCreateForm)}
            >
              <Feather name="plus" size={14} color="#333" />
              <Text style={styles.addButtonText}>Create New Coupon</Text>
            </Pressable>
          </View>
        </View>

        {loading && <LoadingIcon />}

        {showCreateForm && (
          <ThemedCard style={styles.createFormCard}>
            <CardHeading title="Create New Coupon" />

            <Input
              label="Coupon Name"
              value={couponName}
              updateValue={setCouponName}
              placeholder="Enter coupon name"
            />

            <Input
              label="Coupon Code"
              value={couponCode}
              updateValue={setCouponCode}
              placeholder="Enter coupon code"
              inputProps={{ autoCapitalize: "characters" }}
            />

            <View style={styles.discountInputs}>
              <Input
                style={styles.discountInput}
                label="Discount %"
                value={discountPercentage}
                updateValue={setDiscountPercentage}
                placeholder="0"
                keyboardType="numeric"
              />
              <Text style={styles.orText}>OR</Text>
              <Input
                style={styles.discountInput}
                label="Flat Discount ₹"
                value={flatDiscount}
                updateValue={setFlatDiscount}
                placeholder="0"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.amountInputs}>
              <Input
                style={styles.amountInput}
                label="Min Booking Amount ₹"
                value={minBookingAmount}
                updateValue={setMinBookingAmount}
                placeholder="0"
                keyboardType="numeric"
              />
              <Input
                style={styles.amountInput}
                label="Max Discount Amount ₹"
                value={maxDiscountAmount}
                updateValue={setMaxDiscountAmount}
                placeholder="0"
                keyboardType="numeric"
              />
            </View>

            <Input
              style={styles.usageInput}
              label="Maximum Uses"
              value={maxUses}
              updateValue={setMaxUses}
              placeholder="1"
              keyboardType="numeric"
            />

            <View style={styles.activeToggle}>
              <Text style={styles.toggleLabel}>Active:</Text>
              <Pressable
                style={[styles.toggleButton, isActive && styles.toggleActive]}
                onPress={() => setIsActive(!isActive)}
              >
                <Text style={styles.toggleText}>{isActive ? "Yes" : "No"}</Text>
              </Pressable>
            </View>

            <View style={styles.formActions}>
              <ThemedButton
                title="Cancel"
                callback={async () => setShowCreateForm(false)}
              />
              <ThemedButton
                title={loading ? "Creating..." : "Create Coupon"}
                callback={handleCreateCoupon}
                disabled={loading}
              />
            </View>
          </ThemedCard>
        )}

        <View style={styles.couponsContainer}>
          {coupons.length ? (
            coupons.map((coupon: CouponData) => (
              <ThemedCard key={coupon.id} style={styles.couponCard}>
                <Pressable onPress={() => handleCouponPress(coupon)}>
                  <View style={styles.couponHeader}>
                    <View style={styles.couponInfo}>
                      <Text style={styles.couponName}>{coupon.name}</Text>
                      <Text style={styles.couponCode}>{coupon.code}</Text>
                    </View>
                    <View style={styles.couponActions}>
                      <Badge
                        text={coupon.isActive ? "Active" : "Inactive"}
                        type={coupon.isActive ? "success" : "error"}
                      />
                      <Pressable
                        style={styles.deleteButton}
                        onPress={() => handleDeleteCoupon(coupon.id)}
                      >
                        <Feather name="trash-2" size={16} color="#FF6B6B" />
                      </Pressable>
                    </View>
                  </View>

                  <View style={styles.couponDetails}>
                    {coupon.discountPercentage && (
                      <Text style={styles.discountText}>
                        {coupon.discountPercentage}% off
                      </Text>
                    )}
                    {coupon.flatDiscount && (
                      <Text style={styles.discountText}>
                        ₹{coupon.flatDiscount} off
                      </Text>
                    )}
                    {coupon.minBookingAmount > 0 && (
                      <Text style={styles.conditionText}>
                        Min booking: ₹{coupon.minBookingAmount}
                      </Text>
                    )}
                    {coupon.maxDiscountAmount > 0 && (
                      <Text style={styles.conditionText}>
                        Max discount: ₹{coupon.maxDiscountAmount}
                      </Text>
                    )}
                    <Text style={styles.usageText}>
                      Max uses: {coupon.maxUses}
                    </Text>
                  </View>
                </Pressable>
              </ThemedCard>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Ionicon size={48} name="ticket-outline" color={"#6C757D"} />
              <Text style={styles.emptyStateTitle}>No Coupons</Text>
              <Text style={styles.emptyStateText}>
                Create your first coupon to offer discounts to your customers
              </Text>
              <ThemedButton
                title="Create First Coupon"
                callback={async () => setShowCreateForm(true)}
              />
            </View>
          )}
        </View>
      </ScrollView>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  container: {
    padding: 10,
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
    paddingHorizontal: 10,
    position: "sticky",
    top: 0,
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  addButton: {
    backgroundColor: "#f1f1f1",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    borderColor: "#ccc",
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    flexDirection: "row",
    gap: 4,
  },
  addButtonText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#333",
  },
  createFormCard: {
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 12,
    padding: 16,
  },
  discountInputs: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 8,
  },
  discountInput: {
    flex: 1,
  },
  orText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#666",
  },
  amountInputs: {
    flexDirection: "row",
    gap: 12,
    marginVertical: 8,
  },
  amountInput: {
    flex: 1,
  },
  usageInput: {
    marginVertical: 8,
  },
  activeToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 12,
  },
  toggleLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
  toggleButton: {
    backgroundColor: "#E0E0E0",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  toggleActive: {
    backgroundColor: "#4CAF50",
  },
  toggleText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
  formActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  couponsContainer: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  couponCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  couponHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  couponInfo: {
    flex: 1,
  },
  couponName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  couponCode: {
    fontSize: 14,
    fontWeight: "500",
    color: "#007AFF",
    backgroundColor: "#F0F8FF",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: "flex-start",
  },
  couponActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  deleteButton: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: "#FFF5F5",
  },
  couponDetails: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  discountText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#4CAF50",
    backgroundColor: "#F1F8E9",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  conditionText: {
    fontSize: 12,
    color: "#666",
    backgroundColor: "#F5F5F5",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
  },
  usageText: {
    fontSize: 12,
    color: "#666",
    backgroundColor: "#F5F5F5",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: "#6C757D",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 24,
  },
});

export default UserCouponsPage;
