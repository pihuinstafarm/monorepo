import React, { useMemo } from "react";
import { ThemedCard } from "../ThemedCard";
import ImageWithOverlay from "./ImageWithOverlay";
import { ImageSourcePropType, StyleSheet, View } from "react-native";
import DateRow from "./calendar/DateRow";
import { DynamicStyleView } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import { DateTime } from "luxon";

interface PropertyCardProps {
  propertyId: string;
  name: string;
  image: ImageSourcePropType;
  price?: number;
}

export default function PropertyCard({
  name,
  image,
  price,
  propertyId,
}: PropertyCardProps) {
  const colors = useColors();
  const dynamicStyles = useMemo<DynamicStyleView>(() => {
    return {
      container: [
        styles.container,
        {
          borderColor: colors.border200,
        },
      ],
    };
  }, [colors]);

  const startDate = useMemo(() => new Date(), []);
  const endDate = useMemo(
    () => DateTime.now().plus({ days: 8 }).toJSDate(),
    []
  );

  return (
    <ThemedCard style={dynamicStyles.container}>
      <View style={styles.content}>
        <ImageWithOverlay
          name={name}
          image={image}
          price={price}
          bottomSlot={
            <DateRow
              propertyId={propertyId}
              startDate={startDate}
              endDate={endDate}
            />
          }
        />
      </View>
    </ThemedCard>
  );
}

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "row",
    overflow: "hidden",
    // padding: 15,
    borderWidth: 1,
  },
  content: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    width: "100%",
  },
});
