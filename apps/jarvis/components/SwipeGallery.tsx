import React, { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import ImageWithOverlay from "./navigation/ImageWithOverlay";
import { useColors } from "@/hooks/useColorScheme";
import { DynamicStyleView } from "@/constants/DynamicStyle.types";
import { Property, PropertyData } from "@/types";
import { usePropertyImage } from "@/hooks/usePropertyImage";

interface SwipeGalleryProps {
  property?: PropertyData;
}

const SwipeGallery = React.memo(({ property }: SwipeGalleryProps) => {
  const colors = useColors();
  const { imageUrl } = usePropertyImage(property?.id || null);

  const dynamicStyles = useMemo<DynamicStyleView>(() => {
    return {
      loadingContainer: [
        styles.loadingContainer,
        {
          backgroundColor: colors.border200,
        },
      ],
    };
  }, [colors]);

  return property ? (
    <ImageWithOverlay
      name={property.propertyName}
      image={
        imageUrl 
          ? { uri: imageUrl }
          : require("@/assets/images/demo/building1.png")
      }
      size="small"
    />
  ) : (
    <View style={dynamicStyles.loadingContainer}>
      <Text>Loading...</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  loadingContainer: {
    height: 160,
    width: "100%",
    borderRadius: 5,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
});

export default SwipeGallery;
