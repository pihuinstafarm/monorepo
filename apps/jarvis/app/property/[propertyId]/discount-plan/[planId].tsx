import CardHeading from "@/components/CardHeading";
import PropertyDetailLayout from "@/components/property/PropertyLayout";
import SectionHeading from "@/components/SectionHeading";
import ThemedButton from "@/components/ThemedButton";
import { ThemedCard } from "@/components/ThemedCard";
import { usePopup } from "@/store/loadingPopupStore";
import { useProperties } from "@/store/propertyStore";
import { useCurrentProperty } from "@/hooks/useCurrentProperty";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import React, { useEffect, useState, useCallback } from "react";
import { StyleSheet, View, Text, Pressable, ScrollView } from "react-native";
import { PropertyDiscountPlanData, DiscountPlanValueData } from "@/types";
import { Ionicon } from "@/components/icons/Ionicon";
import Input from "@/components/input/Input";
import LoadingIcon from "@/components/icons/LoadingIcon";
import { Badge } from "@/components/Badge";

const DiscountPlanDetailPage = () => {
  const router = useRouter();
  const popup = usePopup();
  const property = useCurrentProperty();
  const { planId } = useLocalSearchParams();
  const { 
    getDiscountPlans,
    deleteDiscountPlan,
    addDiscountPlanValue,
    updateDiscountPlanValue,
    deleteDiscountPlanValue,
    updateDiscountPlan
  } = useProperties();
  
  const [plan, setPlan] = useState<PropertyDiscountPlanData | null>(null);
  const [loading, setLoading] = useState(false);
  const [showAddValueForm, setShowAddValueForm] = useState(false);
  const [showEditValueForm, setShowEditValueForm] = useState<string | null>(null);
  const [showEditPlanForm, setShowEditPlanForm] = useState(false);
  
  // Form states
  const [planName, setPlanName] = useState("");
  const [planIsActive, setPlanIsActive] = useState(true);
  const [valueMinDays, setValueMinDays] = useState("");
  const [valueDiscountPercentage, setValueDiscountPercentage] = useState("");
  const [valueFlatDiscount, setValueFlatDiscount] = useState("");
  const [editingValue, setEditingValue] = useState<DiscountPlanValueData | null>(null);

  const loadPlan = async () => {
    if (!property || !planId) return;
    
    setLoading(true);
    const plans = await getDiscountPlans(property.id);
    if (plans) {
      const foundPlan = plans.find(p => p.discountPlan.id === planId);
      if (foundPlan) {
        setPlan(foundPlan);
        setPlanName(foundPlan.discountPlan.name);
        setPlanIsActive(foundPlan.discountPlan.isActive);
      }
    }
    setLoading(false);
  };

  const handleDeletePlan = async () => {
    if (!plan) return;
    
    popup.setConfirm("Do you want to delete this discount plan?", async () => {
      const success = await deleteDiscountPlan(plan.discountPlan.id);
      if (success) {
        router.replace(`/property/${property?.id}/discount-plans`);
      }
    });
  };

  const handleDeleteValue = async (valueId: string) => {
    if (!plan) return;
    
    popup.setConfirm("Do you want to delete this discount value?", async () => {
      const success = await deleteDiscountPlanValue(valueId);
      if (success) {
        await loadPlan();
      }
    });
  };

  const handleUpdatePlan = async () => {
    if (!plan || !planName.trim()) {
      return popup.setError("Please enter a plan name");
    }
    
    setLoading(true);
    const success = await updateDiscountPlan(plan.discountPlan.id, planName.trim(), planIsActive);
    if (success) {
      setShowEditPlanForm(false);
      await loadPlan();
    }
    setLoading(false);
  };

  const handleAddValue = async () => {
    if (!plan || !valueMinDays || (!valueDiscountPercentage && !valueFlatDiscount)) {
      return popup.setError("Please fill all required fields");
    }
    
    const minDays = parseInt(valueMinDays);
    const discountPercentage = valueDiscountPercentage ? parseFloat(valueDiscountPercentage) : undefined;
    const flatDiscount = valueFlatDiscount ? parseFloat(valueFlatDiscount) : undefined;
    
    if (isNaN(minDays) || minDays <= 0) {
      return popup.setError("Minimum days must be a positive number");
    }
    
    if (discountPercentage && (isNaN(discountPercentage) || discountPercentage <= 0 || discountPercentage > 100)) {
      return popup.setError("Discount percentage must be between 1 and 100");
    }
    
    if (flatDiscount && (isNaN(flatDiscount) || flatDiscount <= 0)) {
      return popup.setError("Flat discount must be a positive number");
    }
    
    // Check if both percentage and flat discount are provided
    if (discountPercentage && flatDiscount) {
      return popup.setError("Please provide either discount percentage OR flat discount, not both");
    }
    
    setLoading(true);
    const success = await addDiscountPlanValue(plan.discountPlan.id, minDays, discountPercentage, flatDiscount);
    if (success) {
      setValueMinDays("");
      setValueDiscountPercentage("");
      setValueFlatDiscount("");
      setShowAddValueForm(false);
      await loadPlan();
    }
    setLoading(false);
  };

  const handleUpdateValue = async () => {
    if (!editingValue || !valueMinDays) {
      return popup.setError("Please enter minimum days");
    }
    
    const minDays = parseInt(valueMinDays);
    const discountPercentage = valueDiscountPercentage ? parseFloat(valueDiscountPercentage) : undefined;
    const flatDiscount = valueFlatDiscount ? parseFloat(valueFlatDiscount) : undefined;
    
    if (isNaN(minDays) || minDays <= 0) {
      return popup.setError("Minimum days must be a positive number");
    }
    
    if (discountPercentage && (isNaN(discountPercentage) || discountPercentage <= 0 || discountPercentage > 100)) {
      return popup.setError("Discount percentage must be between 1 and 100");
    }
    
    if (flatDiscount && (isNaN(flatDiscount) || flatDiscount <= 0)) {
      return popup.setError("Flat discount must be a positive number");
    }
    
    // Check if both percentage and flat discount are provided
    if (discountPercentage && flatDiscount) {
      return popup.setError("Please provide either discount percentage OR flat discount, not both");
    }
    
    setLoading(true);
    const success = await updateDiscountPlanValue(editingValue.id, minDays, discountPercentage, flatDiscount);
    if (success) {
      setEditingValue(null);
      setValueMinDays("");
      setValueDiscountPercentage("");
      setValueFlatDiscount("");
      setShowEditValueForm(null);
      await loadPlan();
    }
    setLoading(false);
  };

  const startEditValue = (value: DiscountPlanValueData) => {
    setEditingValue(value);
    setValueMinDays(value.minDays.toString());
    setValueDiscountPercentage(value.discountPercentage || "");
    setValueFlatDiscount(value.flatDiscount?.toString() || "");
    setShowEditValueForm(value.id);
  };

  useEffect(() => {
    if (property && planId) {
      loadPlan();
    }
  }, [property, planId]);

  // Refresh plan when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (property && planId) {
        loadPlan();
      }
    }, [property, planId])
  );

  const formatDiscountValue = (value: DiscountPlanValueData) => {
    if (value.discountPercentage) {
      return `${value.discountPercentage}% off`;
    } else if (value.flatDiscount) {
      return `₹${value.flatDiscount} off`;
    }
    return "No discount";
  };

  if (!plan) {
    return (
      <PropertyDetailLayout
        backButtonCallback={() => router.replace(`/property/${property?.id}/discount-plans`)}
      >
        <View style={styles.container}>
          {loading ? <LoadingIcon /> : <Text style={styles.errorText}>Plan not found</Text>}
        </View>
      </PropertyDetailLayout>
    );
  }

  return (
    <PropertyDetailLayout
      backButtonCallback={() => router.replace(`/property/${property?.id}/discount-plans`)}
    >
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerTitle}>
            <Text style={styles.headerTitleText} numberOfLines={1} ellipsizeMode="tail">
              {plan.discountPlan.name}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable onPress={() => setShowEditPlanForm(true)}>
              <View style={styles.editIconContainer}>
                <Ionicon size={16} name="create" color={"#007AFF"} />
              </View>
            </Pressable>
            <Pressable onPress={handleDeletePlan}>
              <View style={styles.deleteIconContainer}>
                <Ionicon size={16} name="trash" color={"#FFFFFF"} />
              </View>
            </Pressable>
          </View>
        </View>
        
        {loading && <LoadingIcon />}
        
        {showEditPlanForm && (
          <ThemedCard style={styles.editFormCard}>
            <CardHeading title="Edit Discount Plan" />
            <Input
              value={planName}
              updateValue={setPlanName}
              placeholder="Enter plan name..."
            />
            <View style={styles.activeToggle}>
              <Text style={styles.toggleLabel}>Active:</Text>
              <Pressable onPress={() => setPlanIsActive(!planIsActive)}>
                <View style={[styles.toggleButton, planIsActive && styles.toggleActive]}>
                  <Text style={styles.toggleText}>{planIsActive ? "Yes" : "No"}</Text>
                </View>
              </Pressable>
            </View>
            <View style={styles.formActions}>
              <ThemedButton 
                title="Update Plan" 
                callback={handleUpdatePlan}
              />
              <ThemedButton 
                title="Cancel" 
                callback={async () => setShowEditPlanForm(false)}
              />
            </View>
          </ThemedCard>
        )}
        
        <ThemedCard style={styles.planInfoCard}>
          <View style={styles.planInfoHeader}>
            <Text style={styles.planInfoTitle}>Plan Information</Text>
            <View style={styles.planStatus}>
              {plan.discountPlan.isActive ? (
                <Badge text="Active" type="success" />
              ) : (
                <Badge text="Inactive" type="error" />
              )}
            </View>
          </View>
          <View style={styles.planDetails}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Name:</Text>
              <Text style={styles.detailValue}>{plan.discountPlan.name}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Status:</Text>
              <Text style={styles.detailValue}>
                {plan.discountPlan.isActive ? "Active" : "Inactive"}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Created:</Text>
              <Text style={styles.detailValue}>
                {new Date(plan.discountPlan.createdAt).toLocaleDateString()}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Last Updated:</Text>
              <Text style={styles.detailValue}>
                {new Date(plan.discountPlan.updatedAt).toLocaleDateString()}
              </Text>
            </View>
          </View>
        </ThemedCard>
        
        <View style={styles.valuesSection}>
          <View style={styles.valuesHeader}>
            <SectionHeading title="Discount Values"></SectionHeading>
            {!showAddValueForm && (
              <Pressable onPress={() => setShowAddValueForm(true)}>
                <View style={styles.addIconContainer}>
                  <Ionicon size={16} name="add" color={"#007AFF"} />
                </View>
              </Pressable>
            )}
          </View>
          
          {plan.values.length > 0 ? (
            plan.values.map((value) => (
              <ThemedCard key={value.id} style={styles.valueCard}>
                <View style={styles.valueHeader}>
                  <View style={styles.valueInfo}>
                    <Text style={styles.valueDays}>{value.minDays}+ days</Text>
                    <Text style={styles.valueDiscount}>{formatDiscountValue(value)}</Text>
                  </View>
                  <View style={styles.valueActions}>
                    <Pressable onPress={() => startEditValue(value)}>
                      <View style={styles.editIconContainer}>
                        <Ionicon size={14} name="create" color={"#007AFF"} />
                      </View>
                    </Pressable>
                    <Pressable onPress={() => handleDeleteValue(value.id)}>
                      <View style={styles.deleteIconContainer}>
                        <Ionicon size={14} name="close" color={"#FFFFFF"} />
                      </View>
                    </Pressable>
                  </View>
                </View>
                
                {showEditValueForm === value.id && editingValue && (
                  <View style={styles.editValueForm}>
                    <CardHeading title="Edit Discount Value" />
                    <Text style={styles.warningText}>
                      ⚠️ Please provide either discount percentage OR flat discount, not both
                    </Text>
                    <Input
                      value={valueMinDays}
                      updateValue={setValueMinDays}
                      placeholder="Minimum days (e.g., 7)"
                      keyboardType="numeric"
                    />
                    <Input
                      value={valueDiscountPercentage}
                      updateValue={setValueDiscountPercentage}
                      placeholder="Discount percentage (e.g., 10)"
                      keyboardType="numeric"
                    />
                    <Input
                      value={valueFlatDiscount}
                      updateValue={setValueFlatDiscount}
                      placeholder="Flat discount amount (e.g., 500)"
                      keyboardType="numeric"
                    />
                    <View style={styles.formActions}>
                      <ThemedButton 
                        title="Update Value" 
                        callback={handleUpdateValue}
                      />
                      <ThemedButton 
                        title="Cancel" 
                        callback={async () => {
                          setEditingValue(null);
                          setValueMinDays("");
                          setValueDiscountPercentage("");
                          setValueFlatDiscount("");
                          setShowEditValueForm(null);
                        }}
                      />
                    </View>
                  </View>
                )}
              </ThemedCard>
            ))
          ) : (
            <ThemedCard style={styles.emptyValuesCard}>
              <Text style={styles.emptyValuesText}>No discount values added yet</Text>
            </ThemedCard>
          )}
          
          {showAddValueForm && (
            <ThemedCard style={styles.addValueFormCard}>
              <CardHeading title="Add Discount Value" />
              <Text style={styles.warningText}>
                ⚠️ Please provide either discount percentage OR flat discount, not both
              </Text>
              <Input
                value={valueMinDays}
                updateValue={setValueMinDays}
                placeholder="Minimum days (e.g., 7)"
                keyboardType="numeric"
              />
              <Input
                value={valueDiscountPercentage}
                updateValue={setValueDiscountPercentage}
                placeholder="Discount percentage (e.g., 10)"
                keyboardType="numeric"
              />
              <Input
                value={valueFlatDiscount}
                updateValue={setValueFlatDiscount}
                placeholder="Flat discount amount (e.g., 500)"
                keyboardType="numeric"
              />
              <View style={styles.formActions}>
                <ThemedButton 
                  title="Add Value" 
                  callback={handleAddValue}
                />
                <ThemedButton 
                  title="Cancel" 
                  callback={async () => {
                    setValueMinDays("");
                    setValueDiscountPercentage("");
                    setValueFlatDiscount("");
                    setShowAddValueForm(false);
                  }}
                />
              </View>
            </ThemedCard>
          )}
        </View>
      </ScrollView>
    </PropertyDetailLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  headerTitle: {
    flex: 1, // Allow title to take available space
    marginRight: 10, // Add some space between title and actions
  },
  headerTitleText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  editIconContainer: {
    backgroundColor: "#F0F0F0",
    borderRadius: 20,
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  deleteIconContainer: {
    backgroundColor: "#FF3B30",
    borderRadius: 20,
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  editFormCard: {
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 12,
    padding: 16,
  },
  planInfoCard: {
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 12,
    padding: 16,
  },
  planInfoHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  planInfoTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  planStatus: {
    flexDirection: "row",
  },
  planDetails: {
    gap: 12,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#666",
  },
  detailValue: {
    fontSize: 14,
    color: "#333",
  },
  valuesSection: {
    gap: 12,
  },
  valuesHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  addIconContainer: {
    backgroundColor: "#F0F8FF",
    borderRadius: 20,
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#007AFF",
  },
  valueCard: {
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 12,
    padding: 16,
  },
  valueHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  valueInfo: {
    flex: 1,
  },
  valueDays: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  valueDiscount: {
    fontSize: 14,
    color: "#28A745",
    fontWeight: "500",
  },
  valueActions: {
    flexDirection: "row",
    gap: 6,
  },
  emptyValuesCard: {
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 12,
    borderStyle: "dashed",
  },
  emptyValuesText: {
    fontSize: 14,
    color: "#666",
    fontStyle: "italic",
  },
  addValueForm: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 12,
    padding: 16,
  },
  editValueForm: {
    marginTop: 12,
    padding: 16,
    backgroundColor: "#F8F9FA",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E9ECEF",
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
  errorText: {
    textAlign: "center",
    fontSize: 16,
    color: "#666",
    marginTop: 20,
  },
  warningText: {
    fontSize: 12,
    color: "#FF9800",
    marginBottom: 12,
    textAlign: "center",
  },
  addValueFormCard: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 12,
    padding: 16,
  },
});

export default DiscountPlanDetailPage; 