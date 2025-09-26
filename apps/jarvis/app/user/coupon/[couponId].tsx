import CardHeading from "@/components/CardHeading";
import SectionHeading from "@/components/SectionHeading";
import ThemedButton from "@/components/ThemedButton";
import { ThemedCard } from "@/components/ThemedCard";
import { ThemedView } from "@/components/ThemedView";
import { usePopup } from "@/store/loadingPopupStore";
import { useProperties } from "@/store/propertyStore";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { StyleSheet, View, Text, Pressable, ScrollView, Switch } from "react-native";
import { CouponData, PropertyData } from "@/types";
import { FontAwesomeIcon } from "@/components/icons/FontAwesomeIcon";
import { Ionicon } from "@/components/icons/Ionicon";
import Input from "@/components/input/Input";
import LoadingIcon from "@/components/icons/LoadingIcon";
import { Badge } from "@/components/Badge";
import { useUser } from "@/store/userStore";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColorScheme";

const CouponDetailPage = () => {
  const router = useRouter();
  const popup = usePopup();
  const colors = useColors();
  const { couponId } = useLocalSearchParams<{ couponId: string }>();
  const { user } = useUser();
  const { 
    getAllCoupons,
    updateCoupon,
    deleteCoupon,
    addPropertyCoupon,
    removePropertyCoupon,
    getPropertyCoupons
  } = useProperties();
  
  const [loading, setLoading] = useState(false);
  const [coupon, setCoupon] = useState<CouponData | null>(null);
  const [properties, setProperties] = useState<PropertyData[]>([]);
  const [propertyStates, setPropertyStates] = useState<Record<string, boolean>>({});
  const [showEditForm, setShowEditForm] = useState(false);
  
  // Form states for editing coupon
  const [couponName, setCouponName] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [discountPercentage, setDiscountPercentage] = useState("");
  const [flatDiscount, setFlatDiscount] = useState("");
  const [minBookingAmount, setMinBookingAmount] = useState("0");
  const [maxDiscountAmount, setMaxDiscountAmount] = useState("0");
  const [maxUses, setMaxUses] = useState("1");
  const [isActive, setIsActive] = useState(true);

  const loadCouponData = async () => {
    if (!couponId) return;
    
    setLoading(true);
    
    // Get coupon details
    const allCoupons = await getAllCoupons();
    if (allCoupons) {
      const foundCoupon = allCoupons.find(c => c.id === couponId);
      if (foundCoupon) {
        setCoupon(foundCoupon);
        // Set form values
        setCouponName(foundCoupon.name);
        setCouponCode(foundCoupon.code);
        setDiscountPercentage(foundCoupon.discountPercentage?.toString() || "");
        setFlatDiscount(foundCoupon.flatDiscount?.toString() || "");
        setMinBookingAmount(foundCoupon.minBookingAmount?.toString() || "0");
        setMaxDiscountAmount(foundCoupon.maxDiscountAmount?.toString() || "0");
        setMaxUses(foundCoupon.maxUses?.toString() || "1");
        setIsActive(foundCoupon.isActive);
      }
    }
    
    setLoading(false);
  };

  const loadPropertiesData = async () => {
    // Get user properties from the store
    const { properties: userProperties } = useProperties();
    setProperties(userProperties);
    
    // Check which properties have this coupon
    const states: Record<string, boolean> = {};
    for (const property of userProperties) {
      const propertyCoupons = await getPropertyCoupons(property.id);
      if (propertyCoupons) {
        states[property.id] = propertyCoupons.some(pc => pc.couponId === couponId);
      }
    }
    setPropertyStates(states);
  };

  const handlePropertyToggle = async (propertyId: string, enabled: boolean) => {
    if (!couponId) return;
    
    setLoading(true);
    
    if (enabled) {
      const success = await addPropertyCoupon(propertyId, couponId, true);
      if (success) {
        setPropertyStates(prev => ({ ...prev, [propertyId]: true }));
      }
    } else {
      const success = await removePropertyCoupon(propertyId, couponId);
      if (success) {
        setPropertyStates(prev => ({ ...prev, [propertyId]: false }));
      }
    }
    
    setLoading(false);
  };

  const handleUpdateCoupon = async () => {
    if (!coupon) return;
    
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
    
    const success = await updateCoupon(
      coupon.id,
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
    
    if (success) {
      setShowEditForm(false);
      await loadCouponData();
    }
    
    setLoading(false);
  };

  const handleDeleteCoupon = async () => {
    if (!coupon) return;
    
    popup.setConfirm("Do you want to delete this coupon permanently? This will remove it from all properties.", async () => {
      const success = await deleteCoupon(coupon.id);
      if (success) {
        router.back();
      }
    });
  };

  useFocusEffect(
    useCallback(() => {
      loadCouponData();
      loadPropertiesData();
    }, [couponId])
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

  if (!coupon) {
    return (
      <ThemedView style={dynamicStyles.page}>
        <View style={styles.loadingContainer}>
          <LoadingIcon />
          <Text>Loading coupon details...</Text>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={dynamicStyles.page}>
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Feather name="arrow-left" size={20} color="#333" />
          </Pressable>
          <SectionHeading title={`Coupon: ${coupon.name}`} />
          <View style={styles.headerActions}>
            <Pressable 
              style={styles.editButton} 
              onPress={() => setShowEditForm(!showEditForm)}
            >
              <Feather name="edit" size={14} color="#333" />
              <Text style={styles.buttonText}>Edit</Text>
            </Pressable>
            <Pressable 
              style={styles.deleteButton} 
              onPress={handleDeleteCoupon}
            >
              <Feather name="trash-2" size={14} color="#FF6B6B" />
              <Text style={[styles.buttonText, { color: "#FF6B6B" }]}>Delete</Text>
            </Pressable>
          </View>
        </View>

        {loading && <LoadingIcon />}

        {/* Coupon Details Card */}
        <ThemedCard style={styles.detailCard}>
          <CardHeading title="Coupon Details" />
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Code:</Text>
            <Text style={styles.detailValue}>{coupon.code}</Text>
            <Badge 
              text={coupon.isActive ? "Active" : "Inactive"} 
              type={coupon.isActive ? "success" : "error"}
            />
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Discount:</Text>
            {coupon.discountPercentage && (
              <Text style={styles.detailValue}>{coupon.discountPercentage}% off</Text>
            )}
            {coupon.flatDiscount && (
              <Text style={styles.detailValue}>₹{coupon.flatDiscount} off</Text>
            )}
          </View>
          
          {coupon.minBookingAmount > 0 && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Min Booking:</Text>
              <Text style={styles.detailValue}>₹{coupon.minBookingAmount}</Text>
            </View>
          )}
          
          {coupon.maxDiscountAmount > 0 && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Max Discount:</Text>
              <Text style={styles.detailValue}>₹{coupon.maxDiscountAmount}</Text>
            </View>
          )}
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Max Uses:</Text>
            <Text style={styles.detailValue}>{coupon.maxUses}</Text>
          </View>
        </ThemedCard>

        {/* Edit Form */}
        {showEditForm && (
          <ThemedCard style={styles.editFormCard}>
            <CardHeading title="Edit Coupon" />
            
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
            //   autoCapitalize="characters"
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
                callback={async () => setShowEditForm(false)}
              />
              <ThemedButton
                title={loading ? "Updating..." : "Update Coupon"}
                callback={handleUpdateCoupon}
                disabled={loading}
              />
            </View>
          </ThemedCard>
        )}

        {/* Properties Section */}
        <ThemedCard style={styles.propertiesCard}>
          <CardHeading title="Apply to Properties" />
          <Text style={styles.sectionDescription}>
            Select which properties this coupon should be available for
          </Text>
          
          {properties.length > 0 ? (
            properties.map((property) => (
              <View key={property.id} style={styles.propertyRow}>
                <View style={styles.propertyInfo}>
                  <Text style={styles.propertyName}>{property.propertyName}</Text>
                  <Text style={styles.propertyLocation}>{property.address || `${property.city?.city || ''} ${property.state?.state || ''}`.trim() || 'No location'}</Text>
                </View>
                <Switch
                  value={propertyStates[property.id] || false}
                  onValueChange={(value) => handlePropertyToggle(property.id, value)}
                  disabled={loading}
                />
              </View>
            ))
          ) : (
            <View style={styles.emptyProperties}>
              <Text style={styles.emptyText}>No properties found</Text>
            </View>
          )}
        </ThemedCard>
      </ScrollView>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  container: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  backButton: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: "#F5F5F5",
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  editButton: {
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
  deleteButton: {
    backgroundColor: "#FFF5F5",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    borderColor: "#FFB3B3",
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    flexDirection: "row",
    gap: 4,
  },
  buttonText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#333",
  },
  detailCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 12,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#666",
    minWidth: 80,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    flex: 1,
  },
  editFormCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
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
  propertiesCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  sectionDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 16,
    lineHeight: 20,
  },
  propertyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  propertyInfo: {
    flex: 1,
  },
  propertyName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  propertyLocation: {
    fontSize: 14,
    color: "#666",
  },
  emptyProperties: {
    alignItems: "center",
    paddingVertical: 24,
  },
  emptyText: {
    fontSize: 14,
    color: "#666",
  },
});

export default CouponDetailPage;
