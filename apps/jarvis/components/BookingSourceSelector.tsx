import React, { useState } from "react";
import { StyleSheet, View, Image } from "react-native";
import CardHeading from "./CardHeading";
import BouncyCheckbox from "react-native-bouncy-checkbox";
import Input from "./input/Input";

interface BookingSourceSelectorProps {
  source: string | null;
  update: (d: string) => void;
}

const BookingSourceSelector = React.memo(
  ({ source, update }: BookingSourceSelectorProps) => {
    const [otherSource, setOtherSource] = useState<string>("");

    const updateOtherSource = (d: string) => {
      update(d);
      setOtherSource(d);
    };

    return (
      <View style={styles.container}>
        <CardHeading title="Select Booking Source"></CardHeading>
        <View style={styles.optionsContainer}>
          <View style={styles.option}>
            <View>
              <BouncyCheckbox
                isChecked={source === "_makemytrip"}
                onPress={() => update("_makemytrip")}
                useBuiltInState={false}
              />
            </View>
            <Image
              source={require("@/assets/images/bookingSource/makemytrip.png")}
            />
          </View>
          <View style={styles.option}>
            <View>
              <BouncyCheckbox
                isChecked={source === "_airbnb"}
                onPress={() => update("_airbnb")}
                useBuiltInState={false}
              />
            </View>
            <Image
              source={require("@/assets/images/bookingSource/airbnb.png")}
            />
          </View>
          <View style={styles.option}>
            <View>
              <BouncyCheckbox
                isChecked={source === "_booking"}
                onPress={() => update("_booking")}
                useBuiltInState={false}
              />
            </View>
            <Image
              source={require("@/assets/images/bookingSource/booking.png")}
            />
          </View>
          <View style={styles.option}>
            <View>
              <BouncyCheckbox
                isChecked={source === "_goibibo"}
                onPress={() => update("_goibibo")}
                useBuiltInState={false}
              />
            </View>
            <Image
              source={require("@/assets/images/bookingSource/goibibo.png")}
            />
          </View>
          <View style={styles.option}>
            <View>
              <BouncyCheckbox
                isChecked={source === "_agoda"}
                onPress={() => update("_agoda")}
                useBuiltInState={false}
              />
            </View>
            <Image
              source={require("@/assets/images/bookingSource/agoda.png")}
            />
          </View>
          <View style={styles.option}>
            <View>
              <BouncyCheckbox
                isChecked={!source?.startsWith("_")}
                onPress={() => updateOtherSource(otherSource)}
                useBuiltInState={false}
              />
            </View>
            <View style={styles.inputContainer}>
              <Input
                value={otherSource}
                updateValue={updateOtherSource}
                placeholder="Other..."
              />
            </View>
          </View>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    padding: 15,
  },
  optionsContainer: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  option: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 5,
  },
  inputContainer: { flex: 1, marginRight: 20 },
});

export default BookingSourceSelector;
