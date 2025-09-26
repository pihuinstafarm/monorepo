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
import { PropertyCouponWithDetailsData, CouponData } from "@/types";
import { FontAwesomeIcon } from "@/components/icons/FontAwesomeIcon";
import { Ionicon } from "@/components/icons/Ionicon";
import Input from "@/components/input/Input";
import LoadingIcon from "@/components/icons/LoadingIcon";
import { Badge } from "@/components/Badge";
import { useUser } from "@/store/userStore";
import CouponCard from "@/components/property/CouponCard";
import { Feather } from "@expo/vector-icons";

const CouponsPage = () => {
  const router = useRouter();
  const popup = usePopup();
  const property = useCurrentProperty();
  const { user } = useUser();
  const { 
    getPropertyCoupons, 
    addPropertyCoupon,
    removePropertyCoupon,
    getAllCoupons,
    getProperty
  } = useProperties();
  
  const [loading, setLoading] = useState(false);
  const [showAddExistingForm, setShowAddExistingForm] = useState(false);
  const [availableCoupons, setAvailableCoupons] = useState<CouponData[]>([]);
  const [selectedExistingCoupon, setSelectedExistingCoupon] = useState<string>("");

  const handleDeleteCoupon = async (couponId: string) => {
    if (!property) {
      return popup.setError("Error: Property is not defined");
    }
    popup.setConfirm("Do you want to remove this coupon from the property?", async () => {
      await removePropertyCoupon(property.id, couponId);
    });
  };

  const handleCouponPress = (coupon: PropertyCouponWithDetailsData) => {
    // No navigation - just show coupon info in place
    return;
  };

  const handleAddExistingCoupon = async () => {
    if (!property) {
      return popup.setError("Error: Property is not defined");
    }
    if (!selectedExistingCoupon) {
      return popup.setError("Please select a coupon");
    }
    
    setLoading(true);
    const success = await addPropertyCoupon(property.id, selectedExistingCoupon, true);
    if (success) {
      setSelectedExistingCoupon("");
      setShowAddExistingForm(false);
    }
    setLoading(false);
  };

  const loadCoupons = async () => {
    if (!property) return;
    
    setLoading(true);
    await getPropertyCoupons(property.id);
    setLoading(false);
  };

  const loadAvailableCoupons = async () => {
    const coupons = await getAllCoupons();
    if (coupons) {
      setAvailableCoupons(coupons);
    }
  };

  useEffect(() => {
    if (property) {
      loadCoupons();
    }
  }, [property]);

  useEffect(() => {
    if (showAddExistingForm) {
      loadAvailableCoupons();
    }
  }, [showAddExistingForm]);

  // Refresh coupons when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (property) {
        loadCoupons();
      }
    }, [property])
  );

  return (
    <PropertyDetailLayout
      backButtonCallback={() => router.replace(`/property/${property?.id}`)}
    >
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <SectionHeading title="Property Coupons" />
          <View style={styles.headerActions}>
            <Pressable 
              style={styles.addButton} 
              onPress={() => setShowAddExistingForm(!showAddExistingForm)}
            >
              <Feather name="link" size={14} color="#333" />
              <Text style={styles.addButtonText}>Add Existing Coupon</Text>
            </Pressable>
          </View>
        </View>
        
        {loading && <LoadingIcon />}
        
        {showAddExistingForm && (
          <ThemedCard style={styles.createFormCard}>
            <CardHeading title="Add Existing Coupon" />
            <Text style={styles.inputLabel}>Select Coupon:</Text>
            <View style={styles.couponSelector}>
              {availableCoupons.map((coupon) => (
                <Pressable
                  key={coupon.id}
                  onPress={() => setSelectedExistingCoupon(coupon.id)}
                  style={[
                    styles.couponOption,
                    selectedExistingCoupon === coupon.id && styles.couponOptionSelected
                  ]}
                >
                  <Text style={styles.couponOptionName}>{coupon.name}</Text>
                  <Text style={styles.couponOptionCode}>Code: {coupon.code}</Text>
                </Pressable>
              ))}
            </View>
            <View style={styles.formActions}>
              <ThemedButton 
                title="Add Coupon" 
                callback={handleAddExistingCoupon}
              />
              <ThemedButton 
                title="Cancel" 
                callback={async () => setShowAddExistingForm(false)}
              />
            </View>
          </ThemedCard>
        )}
        
        <View style={styles.couponsContainer}>
          {(() => {
            const currentProperty = getProperty(property?.id || null);
            const coupons = currentProperty?.coupons || [];
            
            return coupons.length ? (
              coupons.map((coupon: PropertyCouponWithDetailsData) => (
                <CouponCard
                  key={coupon.couponId}
                  coupon={coupon}
                  onDeleteCoupon={handleDeleteCoupon}
                  onPress={handleCouponPress}
                />
              ))
            ) : (
              <View style={styles.emptyState}>
                <Ionicon size={48} name="ticket-outline" color={"#6C757D"} />
                <Text style={styles.emptyStateTitle}>No Coupons</Text>
                <Text style={styles.emptyStateText}>
                  Add existing coupons to this property to offer discounts to your customers
                </Text>
                <ThemedButton 
                  title="Add Existing Coupon" 
                  callback={async () => setShowAddExistingForm(true)}
                />
              </View>
            );
          })()}
        </View>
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
    position: "sticky",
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
  inputLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
    marginBottom: 4,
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
  couponSelector: {
    maxHeight: 200,
    marginVertical: 8,
  },
  couponOption: {
    padding: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 8,
    marginBottom: 8,
  },
  couponOptionSelected: {
    borderColor: "#007AFF",
    backgroundColor: "#F0F8FF",
  },
  couponOptionName: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
  couponOptionCode: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  formActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  couponsContainer: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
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

export default CouponsPage;
