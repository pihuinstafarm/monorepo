import CardHeading from "@/components/CardHeading";
import ImageViewer from "@/components/ImageViewer";
import PageHeading from "@/components/PageHeading";
import PropertyDetailLayout from "@/components/property/PropertyLayout";
import SectionHeading from "@/components/SectionHeading";
import { ThemedCard } from "@/components/ThemedCard";
import { ThemedView } from "@/components/ThemedView";
import { DynamicStyleView } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import { useCurrentProperty } from "@/hooks/useCurrentProperty";
import { router, useRouter } from "expo-router";
import React, { useMemo } from "react";
import { SafeAreaView, Animated, StyleSheet, View } from "react-native";

export interface UploadImagePageProps {}

const PropertyImagePage = React.memo(({}: UploadImagePageProps) => {
  const router = useRouter();
  const colors = useColors();
  const property = useCurrentProperty();

  const backButtonCallback = () => {
    router.replace(`/property/${property?.id}`);
  };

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
    <PropertyDetailLayout backButtonCallback={backButtonCallback}>
      <ThemedView style={dynamicStyles.page}>
        <SafeAreaView style={styles.scrollview}>
          <View style={styles.page}>
            <Animated.ScrollView>
              <View style={styles.container}>
                {property && (
                  <ThemedCard style={styles.card}>
                    <CardHeading title="Property Images"></CardHeading>
                    <ImageViewer
                      folderPath={`property/images/${property.id}`}
                    ></ImageViewer>
                  </ThemedCard>
                )}
              </View>
            </Animated.ScrollView>
          </View>
        </SafeAreaView>
      </ThemedView>
    </PropertyDetailLayout>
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
    padding: 15,
  },
});

export default PropertyImagePage;
