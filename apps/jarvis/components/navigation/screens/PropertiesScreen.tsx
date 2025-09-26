import { Animated, StyleSheet, View, Text, TouchableOpacity, ScrollView, Image } from "react-native";
import { ThemedView } from "@/components/ThemedView";
import { useMemo, useRef, useState } from "react";
import { DynamicStyleView } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import SectionHeading from "@/components/SectionHeading";
import { WelcomeHeader } from "@/components/navigation/WelcomeHeader";
import { Link, useRouter } from "expo-router";
import { useProperties } from "@/store/propertyStore";
import ThemedButton from "@/components/ThemedButton";
import { ThemedCard } from "@/components/ThemedCard";
import { Colors } from "@/constants/Colors";
import { Feather } from "@expo/vector-icons";
import { usePropertyImage } from "@/hooks/usePropertyImage";


export default function PropertiesScreen() {
  const colors = useColors();
  const { properties } = useProperties();
  console.log("PropertiesScreen->property detailing ", properties[0]);
  const router = useRouter();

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
        <View style={styles.tabLeft}>
          <Text style={styles.tabText}>Your Properties</Text>
        </View>

        {/* <View style={styles.tabRight}>
          <TouchableOpacity
            onPress={() => router.push("/property/new")}
            style={styles.iconButton}
          >
            <Feather name="plus" size={20} color="#000" />
          </TouchableOpacity>
        </View> */}
      </View>


      <ScrollView contentContainerStyle={styles.listContainer}>
        {properties.length > 0 ? (
          properties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))
        ) : (
          <Text style={styles.noPropertiesText}>
            No Listed properties
          </Text>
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

  tabLeft: {
    justifyContent: "center",
  },

  tabText: {
    fontSize: 20,
    fontWeight: "bold",
  },

  tabRight: {
    justifyContent: "center",
    alignItems: "flex-end",
  },
  iconButton: {
    backgroundColor: "#f1f1f1",
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: "#ccc",
  },

  listContainer: {
    paddingTop: 16,
    gap: 16,
    paddingHorizontal: 0,
  },
  card: {
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    // borderColor: Colors.light.tertiary400,
    borderColor: Colors.light.black,
  },

  image: {
    width: "100%",
    height: 250,
  },

  cardContent: {
    padding: 12,
    gap: 6,
  },

  statusBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#d1f7c4",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 6,
  },

  statusText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#2b8a3e",
  },

  propertyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111",
  },

  subText: {
    fontSize: 14,
    color: "#444",
  },

  subTextLocation: {
    fontSize: 13,
    color: "#666",
  },

  noPropertiesText: {
    textAlign: "center",
    marginTop: 30,
    fontSize: 16,
    color: "#888",
  },

});

// PropertyCard component that uses the property image hook
const PropertyCard = ({ property }: { property: any }) => {
  const { imageUrl, isLoading } = usePropertyImage(property.id);
  
  return (
    <Link href={`/property/${property.id}`} asChild>
      <TouchableOpacity style={styles.card}>
        <Image
          source={
            imageUrl 
              ? { uri: imageUrl }
              : require("@/assets/images/demo/building1.png")
          }
          style={styles.image}
          resizeMode="cover"
        />

        <View style={styles.cardContent}>
          {/* can add thia badge later  */}
          {/* <View style={styles.statusBadge}>
            <Text style={styles.statusText}>Listed</Text>
          </View> */}

          <Text style={styles.propertyTitle}>
            {property.propertyName} - {property.bedroomCount ?? "-"} BR Pool Villa
          </Text>

          <Text style={styles.subText}>{property.propertyName}</Text>

          <Text style={styles.subTextLocation}>
            Home in Manikonda, Telangana
          </Text>
        </View>
      </TouchableOpacity>
    </Link>
  );
};

// <ThemedView style={dynamicStyles.page}>
//   <WelcomeHeader />
//   <View style={styles.container}>
//     <SectionHeading
//       title="Your Properties"
//       count={ownedProperties.length}
//       rightSlot={
//         <ThemedButton
//           title="+ New"
//           callback={async () => {
//             router.push("/property/new");
//           }}
//         />
//       }
//     ></SectionHeading>
//     <View style={styles.propertiesContainer}>
//       {ownedProperties.length > 0 ? (
//         ownedProperties.map((p) => (
//           <Link href={`/property/${p.id}`} key={p.id} push>
//             <PropertyCard
//               key={p.id}
//               propertyId={p.id}
//               name={p.propertyName}
//               image={require("@/assets/images/demo/building1.png")}
//               price={p.weekdayPrice ?? undefined}
//             />
//           </Link>
//         ))
//       ) : (
//         <ThemedCard>
//           <Text style={styles.content}>You have no owned properties.</Text>
//         </ThemedCard>
//       )}
//     </View>
//     {managedProperties.length > 0 && (
//       <>
//         <SectionHeading
//           title="Managed Properties"
//           count={managedProperties.length}
//         ></SectionHeading>
//         <View style={styles.propertiesContainer}>
//           {managedProperties.map((p) => (
//             <Link href={`/property/${p.id}`} key={p.id} push>
//               <PropertyCard
//                 key={p.id}
//                 propertyId={p.id}
//                 name={p.propertyName}
//                 image={require("@/assets/images/demo/building1.png")}
//                 price={p.weekdayPrice ?? undefined}
//               />
//             </Link>
//           ))}
//         </View>
//       </>
//     )}
//     {caretookProperties.length > 0 && (
//       <>
//         <SectionHeading
//           title="Properties (Caretaker Access)"
//           count={caretookProperties.length}
//         ></SectionHeading>
//         <View style={styles.propertiesContainer}>
//           {caretookProperties.map((p) => (
//             <Link href={`/property/${p.id}`} key={p.id} push>
//               <PropertyCard
//                 key={p.id}
//                 propertyId={p.id}
//                 name={p.propertyName}
//                 image={require("@/assets/images/demo/building1.png")}
//                 price={p.weekdayPrice ?? undefined}
//               />
//             </Link>
//           ))}
//         </View>
//       </>
//     )}
//   </View>
// </ThemedView>

// const styles = StyleSheet.create({
//   page: {
//     width: "100%",
//   },
//   container: {
//     padding: 20,
//     display: "flex",
//     flexDirection: "column",
//     gap: 10,
//   },
//   propertiesContainer: {
//     display: "flex",
//     flexDirection: "column",
//     gap: 10,
//   },
//   content: {
//     padding: 20,
//   },
// });