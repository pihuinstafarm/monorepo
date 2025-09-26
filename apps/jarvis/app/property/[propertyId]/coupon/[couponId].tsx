import CardHeading from "@/components/CardHeading";
import PropertyDetailLayout from "@/components/property/PropertyLayout";
import SectionHeading from "@/components/SectionHeading";
import ThemedButton from "@/components/ThemedButton";
import { ThemedCard } from "@/components/ThemedCard";
import { usePopup } from "@/store/loadingPopupStore";
import { useProperties } from "@/store/propertyStore";
import { useCurrentProperty } from "@/hooks/useCurrentProperty";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { StyleSheet, View, Text, Pressable, ScrollView } from "react-native";
import { PropertyCouponWithDetailsData } from "@/types";
import { FontAwesomeIcon } from "@/components/icons/FontAwesomeIcon";
import { Ionicon } from "@/components/icons/Ionicon";
import Input from "@/components/input/Input";
import LoadingIcon from "@/components/icons/LoadingIcon";
import { Badge } from "@/components/Badge";
import { useUser } from "@/store/userStore";

const CouponDetailPage = () => {
  const router = useRouter();
  const popup = usePopup();
  const property = useCurrentProperty();
  const { couponId } = useLocalSearchParams<{ couponId: string }>();
  const { user } = useUser();
  const { 
    getPropertyCoupons,
    updateCoupon,
    updatePropertyCoupon,
    removePropertyCoupon,
    calculateCouponDiscount,
    getProperty
  } = useProperties();
  
  const [loading, setLoading] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [coupon, setCoupon] = useState<PropertyCouponWithDetailsData | null>(null);
  
  // Form states for editing coupon
  const [couponName, setCouponName] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [discountPercentage, setDiscountPercentage] = useState("");
  const [flatDiscount, setFlatDiscount] = useState("");
  const [minBookingAmount, setMinBookingAmount] = useState("0");
  const [maxDiscountAmount, setMaxDiscountAmount] = useState("0");
  const [maxUses, setMaxUses] = useState("1");
  const [isActive, setIsActive] = useState(true);
  const [isAllowed, setIsAllowed] = useState(true);

  const loadCouponDetails = async () => {
    if (!property || !couponId) return;
    
    setLoading(true);
    await getPropertyCoupons(property.id);
    
    const currentProperty = getProperty(property.id);
    const foundCoupon = currentProperty?.coupons?.find(c => c.couponId === couponId);
    
    if (foundCoupon) {
      setCoupon(foundCoupon);
      // Initialize form with current values
      setCouponName(foundCoupon.coupon.name);
      setCouponCode(foundCoupon.coupon.code);
      setDiscountPercentage(foundCoupon.coupon.discountPercentage?.toString() || "");
      setFlatDiscount(foundCoupon.coupon.flatDiscount?.toString() || "");
      setMinBookingAmount(foundCoupon.coupon.minBookingAmount.toString());
      setMaxDiscountAmount(foundCoupon.coupon.maxDiscountAmount.toString());
      setMaxUses(foundCoupon.coupon.maxUses.toString());
      setIsActive(foundCoupon.coupon.isActive);
      setIsAllowed(foundCoupon.allowed);
    }
    setLoading(false);
  };

  const handleUpdateCoupon = async () => {
    if (!property || !couponId) {
      return popup.setError("Error: Property or coupon is not defined");
    }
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
    
    // Update the coupon details
    const couponSuccess = await updateCoupon(
      couponId,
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
    
    // Update property coupon association
    if (couponSuccess) {
      await updatePropertyCoupon(property.id, couponId, isAllowed);
      setShowEditForm(false);
      loadCouponDetails(); // Refresh the data
    }
    
    setLoading(false);
  };

  const handleDeleteCoupon = async () => {
    if (!property || !couponId) {
      return popup.setError("Error: Property or coupon is not defined");
    }
    
    popup.setConfirm("Do you want to remove this coupon from the property?", async () => {
      const success = await removePropertyCoupon(property.id, couponId);
      if (success) {
        router.replace(`/property/${property.id}/coupons`);
      }
    });
  };

  const handleTestCoupon = async () => {
    if (!property || !coupon) {
      return popup.setError("Error: Property or coupon is not defined");
    }
    
    // Test with sample values
    const testAmount = 1000;
    const testDays = 3;
    
    setLoading(true);
    const result = await calculateCouponDiscount(property.id, coupon.coupon.code, testAmount, testDays);
    setLoading(false);
    
    if (result) {
      popup.setSuccess(`Test successful! Discount: ₹${result.discountAmount} (${result.discountPercentage}%)`);
    }
  };

  const formatDiscount = () => {
    if (!coupon) return "No discount";
    if (coupon.coupon.discountPercentage) {
      return `${coupon.coupon.discountPercentage}% off`;
    }
    if (coupon.coupon.flatDiscount) {
      return `₹${coupon.coupon.flatDiscount} off`;
    }
    return "No discount";
  };

  useEffect(() => {
    if (property && couponId) {
      loadCouponDetails();
    }
  }, [property, couponId]);

  // Refresh coupon details when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (property && couponId) {
        loadCouponDetails();
      }
    }, [property, couponId])
  );

  if (!coupon) {
    return (
      <PropertyDetailLayout
        backButtonCallback={() => router.replace(`/property/${property?.id}/coupons`)}
      >
        <View style={styles.container}>
          {loading ? <LoadingIcon /> : <Text>Coupon not found</Text>}
        </View>
      </PropertyDetailLayout>
    );
  }

  return (
    <PropertyDetailLayout
      backButtonCallback={() => router.replace(`/property/${property?.id}/coupons`)}
    >
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <SectionHeading title={`Coupon: ${coupon.coupon.name}`}></SectionHeading>
          <Pressable onPress={() => setShowEditForm(!showEditForm)}>
            <View style={styles.editButton}>
              <Ionicon size={16} name="pencil" color="#000" />
            </View>
          </Pressable>
        </View>
        
        {loading && <LoadingIcon />}
        
        {!showEditForm ? (
          <ThemedCard style={styles.detailCard}>
            <View style={styles.couponInfo}>
              <Text style={styles.couponName}>{coupon.coupon.name}</Text>
              <Text style={styles.couponCode}>Code: {coupon.coupon.code}</Text>
              <Text style={styles.couponDiscount}>{formatDiscount()}</Text>
              
              <View style={styles.couponDetails}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Min Booking Amount:</Text>
                  <Text style={styles.detailValue}>₹{coupon.coupon.minBookingAmount}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Max Discount Amount:</Text>
                  <Text style={styles.detailValue}>₹{coupon.coupon.maxDiscountAmount}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Usage:</Text>
                  <Text style={styles.detailValue}>
                    {coupon.coupon.usedCount}/{coupon.coupon.maxUses} used
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <View style={styles.statusBadges}>
                    {coupon.coupon.isActive ? (
                      <Badge text="Active" type="success" />
                    ) : (
                      <Badge text="Inactive" type="error" />
                    )}
                    {coupon.allowed ? (
                      <Badge text="Allowed" type="success" />
                    ) : (
                      <Badge text="Not Allowed" type="error" />
                    )}
                  </View>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Created:</Text>
                  <Text style={styles.detailValue}>
                    {new Date(coupon.coupon.createdAt).toLocaleDateString()}
                  </Text>
                </View>
              </View>
              
              <View style={styles.actionButtons}>
                <ThemedButton 
                  title="Test Coupon" 
                  callback={handleTestCoupon}
                />
                <ThemedButton 
                  title="Edit Coupon" 
                  callback={async () => setShowEditForm(true)}
                />
                <ThemedButton 
                  title="Remove from Property" 
                  callback={handleDeleteCoupon}
                />
              </View>
            </View>
          </ThemedCard>
        ) : (
          <ThemedCard style={styles.editFormCard}>
            <CardHeading title="Edit Coupon" />
            <Input
              value={couponName}
              updateValue={setCouponName}
              placeholder="Enter coupon name..."
            />
            <Input
              value={couponCode}
              updateValue={setCouponCode}
              placeholder="Enter coupon code..."
            />
            <View style={styles.discountInputs}>
              <View style={styles.discountInput}>
                <Text style={styles.inputLabel}>Discount %:</Text>
                <Input
                  value={discountPercentage}
                  updateValue={setDiscountPercentage}
                  placeholder="e.g., 20"
                  keyboardType="numeric"
                />
              </View>
              <Text style={styles.orText}>OR</Text>
              <View style={styles.discountInput}>
                <Text style={styles.inputLabel}>Flat Discount ₹:</Text>
                <Input
                  value={flatDiscount}
                  updateValue={setFlatDiscount}
                  placeholder="e.g., 500"
                  keyboardType="numeric"
                />
              </View>
            </View>
            <View style={styles.amountInputs}>
              <View style={styles.amountInput}>
                <Text style={styles.inputLabel}>Min Booking Amount ₹:</Text>
                <Input
                  value={minBookingAmount}
                  updateValue={setMinBookingAmount}
                  placeholder="0"
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.amountInput}>
                <Text style={styles.inputLabel}>Max Discount Amount ₹:</Text>
                <Input
                  value={maxDiscountAmount}
                  updateValue={setMaxDiscountAmount}
                  placeholder="0"
                  keyboardType="numeric"
                />
              </View>
            </View>
            <View style={styles.usageInput}>
              <Text style={styles.inputLabel}>Max Uses:</Text>
              <Input
                value={maxUses}
                updateValue={setMaxUses}
                placeholder="1"
                keyboardType="numeric"
              />
            </View>
            <View style={styles.toggleRow}>
              <View style={styles.activeToggle}>
                <Text style={styles.toggleLabel}>Active:</Text>
                <Pressable onPress={() => setIsActive(!isActive)}>
                  <View style={[styles.toggleButton, isActive && styles.toggleActive]}>
                    <Text style={styles.toggleText}>{isActive ? "Yes" : "No"}</Text>
                  </View>
                </Pressable>
              </View>
              <View style={styles.activeToggle}>
                <Text style={styles.toggleLabel}>Allowed:</Text>
                <Pressable onPress={() => setIsAllowed(!isAllowed)}>
                  <View style={[styles.toggleButton, isAllowed && styles.toggleActive]}>
                    <Text style={styles.toggleText}>{isAllowed ? "Yes" : "No"}</Text>
                  </View>
                </Pressable>
              </View>
            </View>
            <View style={styles.formActions}>
              <ThemedButton 
                title="Update Coupon" 
                callback={handleUpdateCoupon}
              />
              <ThemedButton 
                title="Cancel" 
                callback={async () => setShowEditForm(false)}
              />
            </View>
          </ThemedCard>
        )}
      </ScrollView>
    </PropertyDetailLayout>
  );
};

const styles = StyleSheet.create({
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
  },
  editButton: {
    backgroundColor: "#f1f1f1",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    borderColor: "#ccc",
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  detailCard: {
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 12,
    padding: 16,
  },
  editFormCard: {
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 12,
    padding: 16,
  },
  couponInfo: {
    gap: 16,
  },
  couponName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  couponCode: {
    fontSize: 18,
    fontWeight: "600",
    color: "#007AFF",
  },
  couponDiscount: {
    fontSize: 20,
    color: "#28A745",
    fontWeight: "600",
  },
  couponDetails: {
    gap: 12,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#666",
  },
  detailValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  statusBadges: {
    flexDirection: "row",
    gap: 8,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap",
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
  inputLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
    marginBottom: 4,
  },
  toggleRow: {
    flexDirection: "row",
    gap: 24,
    marginVertical: 12,
  },
  activeToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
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
});

export default CouponDetailPage;
