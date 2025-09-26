import CardHeading from "@/components/CardHeading";
import ImageViewer from "@/components/ImageViewer";
import PageHeading from "@/components/PageHeading";
import { ThemedCard } from "@/components/ThemedCard";
import { ThemedView } from "@/components/ThemedView";
import { DynamicStyleView } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import { router } from "expo-router";
import React, { useMemo } from "react";
import { SafeAreaView, Animated, StyleSheet, View } from "react-native";

export interface UploadImagePageProps {}

const UploadImagePage = React.memo(({}: UploadImagePageProps) => {
  const colors = useColors();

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
      <SafeAreaView style={styles.scrollview}>
        <PageHeading
          title="Upload Photo Id"
          backButtonCallback={() => router.replace("/")}
        ></PageHeading>
        <Animated.ScrollView>
          <View style={styles.container}>
            <ThemedCard style={styles.card}>
              <CardHeading title="Guest 1 Photo id"></CardHeading>
              <ImageViewer folderPath="checkin/default"></ImageViewer>
            </ThemedCard>
          </View>
        </Animated.ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
});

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
    marginBottom: 20,
  },
  card: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    borderRadius: 20,
    overflow: "hidden",
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  container: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    paddingHorizontal: 15,
  },
});

export default UploadImagePage;
