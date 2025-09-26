import React from "react";
import { StyleSheet, View, Text, Pressable } from "react-native";
import { ThemedCard } from "@/components/ThemedCard";
import { Badge } from "@/components/Badge";
import { Ionicon } from "@/components/icons/Ionicon";
import { PropertyDiscountPlanData } from "@/types";

interface DiscountPlanCardProps {
  plan: PropertyDiscountPlanData;
  onDeletePlan: (planId: string) => Promise<void>;
  onPress: (plan: PropertyDiscountPlanData) => void;
}

const DiscountPlanCard: React.FC<DiscountPlanCardProps> = ({
  plan,
  onDeletePlan,
  onPress,
}) => {
  return (
    <Pressable onPress={() => onPress(plan)}>
      <ThemedCard style={styles.card}>
        <View style={styles.planHeader}>
          <View style={styles.planInfo}>
            <Text style={styles.planName}>{plan.discountPlan.name}</Text>
            <View style={styles.planStatus}>
              {plan.discountPlan.isActive ? (
                <Badge text="Active" type="success" />
              ) : (
                <Badge text="Inactive" type="error" />
              )}
            </View>
          </View>
          <View style={styles.planActions}>
            <Pressable onPress={() => onDeletePlan(plan.discountPlan.id)}>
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
  planHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  planInfo: {
    flex: 1,
  },
  planName: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 6,
    color: "#333",
  },
  planStatus: {
    flexDirection: "row",
  },
  planActions: {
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

export default DiscountPlanCard; 