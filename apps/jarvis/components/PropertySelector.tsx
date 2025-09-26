import React, { useEffect, useMemo, useState } from "react";
import {
  ImageSourcePropType,
  StyleSheet,
  View,
  Text,
  Pressable,
} from "react-native";
import SwipeGallery from "./SwipeGallery";
import { Ionicon } from "./icons/Ionicon";
import { DynamicStyleText } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import { useProperties } from "@/store/propertyStore";
import ThemedButton from "./ThemedButton";
import { Link } from "expo-router";
import { usePopup } from "@/store/loadingPopupStore";

interface PropertySelectorProps {
  value: string;
  updateValue: (data: string) => void;
}

const PropertySelector = React.memo(
  ({ value, updateValue }: PropertySelectorProps) => {
    const colors = useColors();
    const { properties } = useProperties();
    const popup = usePopup();
    const listIndex = properties.findIndex((p) => p.id === value);

    const nextProperty = (increment: boolean) => {
      if (!properties.length) return popup.setError("You have no properties.");
      if (listIndex >= 0) {
        if (increment && properties.length > listIndex + 1) {
          updateValue(properties[listIndex + 1].id);
        } else if (!increment && listIndex > 0) {
          updateValue(properties[listIndex - 1].id);
        }
      } else {
        updateValue(properties[0].id);
      }
    };

    useEffect(() => {
      if (listIndex === null) {
        updateValue(properties[0].id);
      }
    }, []);

    const dynamicStyle = useMemo<DynamicStyleText>(() => {
      return {
        icon: {
          color: colors.tertiary400,
        },
      };
    }, [colors]);

    if (!properties.length) {
      return (
        <Link href="/property/new">
          <ThemedButton title="Create new Property"></ThemedButton>
        </Link>
      );
    }

    if (listIndex == -1) {
      updateValue(properties[0].id);
    }

    return (
      <View style={styles.container}>
        <SwipeGallery property={properties.at(listIndex)} />
        <View style={styles.row}>
          <Pressable onPress={() => nextProperty(false)}>
            <Ionicon
              name="chevron-back-circle"
              size={25}
              style={dynamicStyle.icon}
            />
          </Pressable>
          <Text style={styles.text}>
            {listIndex + 1} / {properties.length}
          </Text>
          <Pressable onPressOut={() => nextProperty(true)}>
            <Ionicon
              name="chevron-forward-circle"
              size={25}
              style={dynamicStyle.icon}
            />
          </Pressable>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    gap: 10,
  },
  row: {
    display: "flex",
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontSize: 18,
  },
});

export default PropertySelector;
