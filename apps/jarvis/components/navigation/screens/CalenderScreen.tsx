import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Image, Linking } from "react-native";
import { Link } from "expo-router";
import { useProperties } from "@/store/propertyStore";
import { WelcomeHeader } from "@/components/navigation/WelcomeHeader";
import { ThemedView } from "@/components/ThemedView";
import { useMemo } from "react";
import { DynamicStyleView } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import PropertyCalender from "@/components/property/PropertyCalender";
import { Colors } from "@/constants/Colors";

export default function CalendarScreen() {
  const colors = useColors();

  const { allProperties } = useProperties();

  // const allProperties = [...ownedProperties, ...managedProperties, ...caretookProperties];

  const dynamicStyles = useMemo<DynamicStyleView>(() => {
    return {
      page: [
        styles.page,
        {
          backgroundColor: colors.background50,
        },
      ],
    };
  }, [colors]);

  return (
    <ThemedView style={dynamicStyles.page}>
      <WelcomeHeader />
      <View style={styles.tabsContainer}>
        <Text style={styles.heading}>Your Calenders</Text>
      </View>

      <ScrollView contentContainerStyle={styles.listContainer}>
        {allProperties.length > 0 ? (
          allProperties.map((property) => (
            <Link key={property.id} href={`/calendar/${property.id}`} asChild>
              <TouchableOpacity style={styles.card}>
                <View style={styles.calendarWrapper}>
                  <PropertyCalender propertyId={property.id} />
                </View>
                <View style={styles.propertyNameContainer}>
                  <Text style={styles.propertyNameText}>{property.propertyName}</Text>
                </View>
              </TouchableOpacity>
            </Link>
          ))
        ) : (
          <Text style={styles.noPropertiesText}>No properties found</Text>
        )}


      </ScrollView>
    </ThemedView>


  );
}

const styles = StyleSheet.create({
  page: {
    padding: 16,
    flex: 1,
  },
  tabsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center", // vertically center items
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderColor: "#000000",
    position: "sticky",
    top: 0,
    zIndex: 1000000,
    backgroundColor: Colors.light.background50,
  },
  heading: {
    fontSize: 20,
    fontWeight: "bold",
  },

  listContainer: {
    paddingTop: 16,
    gap: 12,
  },
  card: {
    borderRadius: 12,
    backgroundColor: "#fff",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.light.black,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },

  calendarWrapper: {
    width: "100%",
    height: 300,
    backgroundColor: "#f9f9f9",
    padding: 12,
    justifyContent: "center",
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: "#eee",
  },

  propertyNameContainer: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: "center",
  },

  propertyNameText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#222",
  },


  noPropertiesText: {
    textAlign: "center",
    marginTop: 30,
    fontSize: 16,
    color: "#888",
  },
});
