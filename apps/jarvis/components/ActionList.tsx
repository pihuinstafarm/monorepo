import { DynamicStyleView } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import React, { useMemo } from "react";
import { StyleSheet, View, Text } from "react-native";
import ActionItem, { ActionItemProps } from "./ActionItem";

export interface ActionListProps {
  heading: string;
  items: ActionItemProps[];
}

export default function ActionList({ heading, items }: ActionListProps) {
  const colors = useColors();

  const dynamicStyles = useMemo<DynamicStyleView>(() => {
    return {
      container: [
        styles.container,
        { borderColor: colors.border200, backgroundColor: colors.white },
      ],
    };
  }, [colors]);

  return (
    <View style={dynamicStyles.container}>
      <Text style={styles.heading}>{heading}</Text>
      {items.map((item, index) => (
        <ActionItem
          itemHeading={item.itemHeading}
          callback={item.callback}
          key={index}
          style={{
            borderTopWidth: index === 0 ? 1 : 0,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    borderWidth: 0.5,
    borderRadius: 15,
    paddingTop: 10,
    paddingBottom: 15,
  },
  heading: {
    fontSize: 18,
    fontWeight: "bold",
    paddingBottom: 8,
    paddingLeft: 15,
    paddingTop: 0,
  },
});
