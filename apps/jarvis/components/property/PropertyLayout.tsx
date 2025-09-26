import BackButton from "@/components/BackButton";
import ImageWithOverlay from "@/components/navigation/ImageWithOverlay";
import { useCurrentProperty } from "@/hooks/useCurrentProperty";
import { useProperties } from "@/store/propertyStore";
import { Property, PropertyData } from "@/types";
import { useLocalSearchParams } from "expo-router";
import { useState, useEffect } from "react";
import { View, StyleSheet, Animated } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePropertyImage } from "@/hooks/usePropertyImage";

interface PropertyDetailLayoutProps {
  children: React.ReactNode;
  backButtonCallback: () => void;
}

const PropertyDetailLayout = ({
  children,
  backButtonCallback,
}: PropertyDetailLayoutProps) => {
  const property = useCurrentProperty();
  const { imageUrl } = usePropertyImage(property?.id || null);

  return (
    <View style={styles.page}>
      <View style={{ position: "relative" }}>
        <ImageWithOverlay
          name={property?.propertyName}
          code={property?.propertyCode}
          image={
            imageUrl 
              ? { uri: imageUrl }
              : require("@/assets/images/demo/building1.png")
          }
          price={property?.weekdayPrice}
          size="small"
        />
        <BackButton style={styles.backbutton} callback={backButtonCallback} />
      </View>
      <Animated.ScrollView bounces={false} style={styles.scrollview}>
        <View>{children}</View>
      </Animated.ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  page: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    width: "100%",
    height: "100%",
  },
  scrollview: {
    flex: 1,
  },
  backbutton: {
    position: "absolute",
  },
});

export default PropertyDetailLayout;
