import CardHeading from "@/components/CardHeading";
import DateRangePickerMonth from "@/components/input/DateRangePickerMonth";
import PropertyDetailLayout from "@/components/property/PropertyLayout";
import SectionHeading from "@/components/SectionHeading";
import ThemedButton from "@/components/ThemedButton";
import { ThemedCard } from "@/components/ThemedCard";
import { DateRange, handleClickOnDate } from "@/hooks/useSelectDateRange";
import { usePopup } from "@/store/loadingPopupStore";
import { useProperties } from "@/store/propertyStore";
import { useCurrentProperty } from "@/hooks/useCurrentProperty";
import { useLocalSearchParams, useRouter } from "expo-router";
import { DateTime } from "luxon";
import React, { useEffect, useMemo, useState } from "react";
import { StyleSheet, View, Text, Pressable } from "react-native";
import { UserData } from "@/types";
import UserCard from "@/components/UserCard";
import { FontAwesomeIcon } from "@/components/icons/FontAwesomeIcon";
import { Ionicon } from "@/components/icons/Ionicon";
import Input from "@/components/input/Input";
import { useUser } from "@/store/userStore";
import LoadingIcon from "@/components/icons/LoadingIcon";
import { Badge } from "@/components/Badge";

const PropertyCaretakersPage = () => {
  const router = useRouter();
  const popup = usePopup();
  const property = useCurrentProperty();
  const { user } = useUser();
  const { getCaretakers, addCaretaker, removeCaretaker } = useProperties();
  const [caretakers, setCaretaker] = useState<UserData[]>();
  const [input, setInput] = useState<string>("");

  const handleDelete = async (id: string) => {
    if (!property) {
      return popup.setError("Error: Property is not defined");
    }
    popup.setConfirm("Do you want to remove this caretaker?", () => {
      removeCaretaker(property.id, id);
    });
  };

  const handleAdd = async () => {
    if (!property) {
      return popup.setError("Error: Property is not defined");
    }
    await addCaretaker(property.id, input).then(
      (success) => success && setInput("")
    );
  };

  useEffect(() => {
    if (property) {
      getCaretakers(property.id).then((res) => res && setCaretaker(res));
    }
  }, [property, getCaretakers]);

  return (
    <PropertyDetailLayout
      backButtonCallback={() => router.replace(`/property/${property?.id}`)}
    >
      <View style={styles.container}>
        <SectionHeading title="Property Managers"></SectionHeading>
        <View style={styles.col}>
          {property && caretakers?.length ? (
            caretakers.map((caretaker) => (
              <ThemedCard style={styles.card}>
                <View style={styles.row}>
                  <UserCard data={caretaker} style={styles.flex1} />
                  {user?.id === caretaker.id ? (
                    <Badge text="You" type="info" />
                  ) : (
                    <Pressable onPress={() => handleDelete(caretaker.id)}>
                      <View style={styles.iconContainer}>
                        <Ionicon size={15} name="close" color={"#FFFFFF"} />
                      </View>
                    </Pressable>
                  )}
                </View>
              </ThemedCard>
            ))
          ) : (
            <Text style={styles.centerText}>No caretakers.</Text>
          )}
        </View>
        <ThemedCard style={styles.card}>
          <CardHeading title="Add Caretaker" />
          <Input
            value={input}
            updateValue={setInput}
            placeholder="Enter phone..."
          ></Input>
          <ThemedButton title="Add Caretaker" callback={handleAdd} />
        </ThemedCard>
      </View>
    </PropertyDetailLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    padding: 20,
    gap: 20,
  },
  calendarContainer: {
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },
  calendarHeading: {
    display: "flex",
    flexDirection: "row",
    gap: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  calendarBody: {
    display: "flex",
    flexDirection: "column",
    gap: 5,
  },
  centerText: {
    textAlign: "center",
    marginLeft: "auto",
    marginRight: "auto",
  },
  inputContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  card: {
    padding: 20,
  },
  row: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  flex1: {
    flex: 1,
  },
  col: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  iconContainer: {
    padding: 5,
    paddingHorizontal: 3,
    borderRadius: 5,
    backgroundColor: "red",
  },

  loadingContainer: {
    paddingTop: 20,
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    alignItems: "center",
    flex: 1,
  },
  searchResults: {
    display: "flex",
    flexDirection: "column",
    gap: 5,
    paddingHorizontal: 10,
    paddingTop: 10,
  },
});

export default PropertyCaretakersPage;
