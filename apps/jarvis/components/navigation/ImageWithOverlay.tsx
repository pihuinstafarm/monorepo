import {
  DynamicStyle,
  DynamicStyleText,
  DynamicStyleView,
} from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import React, { useEffect, useMemo } from "react";
import {
  StyleSheet,
  View,
  Image,
  Text,
  ImageSourcePropType,
  ImageStyle,
  TextStyle,
  ViewStyle,
  StyleProp,
  Animated,
  Easing,
} from "react-native";

interface ImageWithOverlayProps {
  name?: string;
  code?: string;
  image?: ImageSourcePropType;
  price?: number | null;
  size?: "small" | "large";
  style?: StyleProp<ViewStyle>;
  bottomSlot?: React.ReactNode;
  priceSlot?: React.ReactNode;
  scrollAnimatedValue?: Animated.Value;
}

export default function ImageWithOverlay({
  name,
  code,
  image,
  price,
  size,
  style,
  bottomSlot,
  priceSlot,
  scrollAnimatedValue,
}: ImageWithOverlayProps) {
  const colors = useColors();
  const dynamicStyles = useMemo<DynamicStyleText>(() => {
    return {
      hotelNameText: [
        styles.overlayText,
        { color: colors.white, fontSize: 20 },
      ],
      hotelPriceText: [
        styles.overlayText,
        { color: colors.white, fontSize: 20 },
      ],
      hotelNameTextContainer: [styles.hotelNameTextContainer],
    };
  }, [colors, size]);

  const dynamicStyleImage = useMemo<DynamicStyle<ImageStyle>>(() => {
    let imageHeight = size === "small" ? 160 : 240;

    return {
      image: [styles.image, { height: imageHeight }],
    };
  }, [size, scrollAnimatedValue]);

  // Loading State if image is null

  if (!image) {
    return (
      <View style={[styles.container, style]}>
        <View style={styles.imageContainer}></View>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <View style={styles.imageContainer}>
        <Animated.Image style={dynamicStyleImage.image} source={image} />
        <View style={styles.bottomOverlay}>
          <View style={styles.bottomOverlayContent}>
            <View>
              {code && (
                <View>
                  <View style={styles.propertyCodeContainer}>
                    <Text style={styles.propertyCodeText}># {code}</Text>
                  </View>
                </View>
              )}
              {name && (
                <View style={styles.hotelNameTextContainer}>
                  <Text style={dynamicStyles.hotelNameText}>{name}</Text>
                </View>
              )}
            </View>
            {priceSlot
              ? priceSlot
              : price && (
                  <View style={styles.hotelPriceContainer}>
                    <Text style={dynamicStyles.hotelPriceText}>{price}</Text>
                  </View>
                )}
          </View>
          {bottomSlot}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: 0,
    overflow: "hidden",
  },
  imageContainer: {
    position: "relative",
    width: "100%",
  },
  image: {
    width: "100%",
  },
  overlayText: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: "auto",
    marginBottom: "auto",
  },
  hotelNameTextContainer: {
    padding: 10,
    borderRadius: 12,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
  },
  hotelPriceContainer: {
    padding: 10,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    borderRadius: 12,
  },
  propertyCodeContainer: {
    padding: 5,
    backgroundColor: "white",
    marginRight: "auto",
    marginBottom: 2,
    borderRadius: 5,
  },
  propertyCodeText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "black",
  },
  bottomOverlay: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    display: "flex",
    flexDirection: "column",
    padding: 10,
  },
  bottomOverlayContent: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    padding: 10,
  },
});
