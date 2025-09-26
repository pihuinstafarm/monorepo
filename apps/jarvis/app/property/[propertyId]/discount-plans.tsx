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
import { PropertyDiscountPlanData, DiscountPlanValueData } from "@/types";
import { FontAwesomeIcon } from "@/components/icons/FontAwesomeIcon";
import { Ionicon } from "@/components/icons/Ionicon";
import Input from "@/components/input/Input";
import LoadingIcon from "@/components/icons/LoadingIcon";
import { Badge } from "@/components/Badge";
import { useUser } from "@/store/userStore";
import DiscountPlanCard from "@/components/property/DiscountPlanCard";
import { Feather } from "@expo/vector-icons";

const DiscountPlansPage = () => {
  const router = useRouter();
  const popup = usePopup();
  const property = useCurrentProperty();
  const { user } = useUser();
  const { 
    getDiscountPlans, 
    createDiscountPlan, 
    deleteDiscountPlan,
    getProperty
  } = useProperties();
  
  const [loading, setLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  
  // Form states
  const [planName, setPlanName] = useState("");
  const [planIsActive, setPlanIsActive] = useState(true);

  const handleDeletePlan = async (planId: string) => {
    if (!property) {
      return popup.setError("Error: Property is not defined");
    }
    popup.setConfirm("Do you want to delete this discount plan?", async () => {
      await deleteDiscountPlan(planId);
    });
  };

  const handlePlanPress = (plan: PropertyDiscountPlanData) => {
    router.push(`/property/${property?.id}/discount-plan/${plan.discountPlan.id}`);
  };

  const handleCreatePlan = async () => {
    if (!property) {
      return popup.setError("Error: Property is not defined");
    }
    if (!planName.trim()) {
      return popup.setError("Please enter a plan name");
    }
    
    setLoading(true);
    const success = await createDiscountPlan(property.id, planName.trim(), planIsActive);
    if (success) {
      setPlanName("");
      setPlanIsActive(true);
      setShowCreateForm(false);
    }
    setLoading(false);
  };



  const loadDiscountPlans = async () => {
    if (!property) return;
    
    setLoading(true);
    await getDiscountPlans(property.id);
    setLoading(false);
  };

  useEffect(() => {
    if (property) {
      loadDiscountPlans();
    }
  }, [property]);

  // Refresh discount plans when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (property) {
        loadDiscountPlans();
      }
    }, [property])
  );

  return (
    <PropertyDetailLayout
      backButtonCallback={() => router.replace(`/property/${property?.id}`)}
    >
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <SectionHeading title="Discount Plans"></SectionHeading>
          <Pressable onPress={() => setShowCreateForm(true)}>
            <View style={styles.addButton}>
              {/* <Ionicon size={20} name="add" color={"#FFFFFF"} /> */}
              <Feather name="plus" size={20} color="#000" />
            </View>
          </Pressable>
        </View>
        
        {loading && <LoadingIcon />}
        
        {showCreateForm && (
          <ThemedCard style={styles.createFormCard}>
            <CardHeading title="Create New Discount Plan" />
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
                title="Create Plan" 
                callback={handleCreatePlan}
              />
              <ThemedButton 
                title="Cancel" 
                callback={async () => setShowCreateForm(false)}
              />
            </View>
          </ThemedCard>
        )}
        
        <View style={styles.plansContainer}>
          {(() => {
            const currentProperty = getProperty(property?.id || null);
            const discountPlans = currentProperty?.discountPlans || [];
            
            return discountPlans.length ? (
              discountPlans.map((plan: PropertyDiscountPlanData) => (
                <DiscountPlanCard
                  key={plan.discountPlanId}
                  plan={plan}
                  onDeletePlan={handleDeletePlan}
                  onPress={handlePlanPress}
                />
              ))
            ) : (
              <View style={styles.emptyState}>
                <Ionicon size={48} name="pricetag-outline" color={"#6C757D"} />
                <Text style={styles.emptyStateTitle}>No Discount Plans</Text>
                <Text style={styles.emptyStateText}>
                  Create your first discount plan to offer special rates to your customers
                </Text>
                <ThemedButton 
                  title="Create First Plan" 
                  callback={async () => setShowCreateForm(true)}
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
  addButton: {
    backgroundColor: "#f1f1f1",
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    borderColor: "#ccc",
    borderWidth: 1,
     paddingVertical: 6,
    paddingHorizontal: 8,
  },
  createFormCard: {
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 12,
    padding: 16,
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
  plansContainer: {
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

export default DiscountPlansPage; 