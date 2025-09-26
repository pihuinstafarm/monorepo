import React from "react";
import { updateCustomer, UpdateCustomerData } from "@/constants/common";
import { StyleSheet, View, Text } from "react-native";
import CardHeading from "./CardHeading";
import Input from "./input/Input";
import Select from "./input/Select";
import DateInput from "./input/DateInput";
import { CustomerData, genderOptions } from "@/types";
import { DateTime } from "luxon";

interface NewUserFormProps {
  enabled?: boolean;
  data: CustomerData;
  update: (data: CustomerData) => void;
}

const NewUserForm = React.memo(
  ({ data, update: _update }: NewUserFormProps) => {
    const updateData = (d: UpdateCustomerData) => {
      _update({
        ...data,
        ...updateCustomer(d),
      });
    };

    return (
      <View style={styles.container}>
        <View style={styles.column}>
          <View style={[styles.row]}>
            <Input
              value={data.firstName}
              updateValue={(d) => updateData({ key: "firstName", data: d })}
              placeholder="First Name"
            />
            <Input
              value={data.lastName || ""}
              updateValue={(d) => updateData({ key: "lastName", data: d })}
              placeholder="Last Name"
            />
          </View>
          <View style={styles.row}>
            <DateInput
              value={DateTime.fromSQL(data.dob).toJSDate()}
              updateValue={(d) =>
                updateData({
                  key: "dob",
                  data: DateTime.fromJSDate(d).toSQLDate() || "",
                })
              }
              placeholder="Date of birth"
            />
            <Select
              value={data.gender}
              options={[...genderOptions]}
              updateValue={(d) => updateData({ key: "gender", data: d })}
              placeholder="Gender"
            />
          </View>
          <Input
            value={data.mobileNumber}
            updateValue={(d) => updateData({ key: "mobileNumber", data: d })}
            formatAsPhoneNumber
            placeholder="Phone Number"
          />
          <Input
            value={data.email || ""}
            updateValue={(d) => updateData({ key: "email", data: d })}
            placeholder="Email"
          />
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-start",
    gap: 10,
  },
  row: {
    display: "flex",
    overflowX: "hidden",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  column: {
    display: "flex",
    gap: 8,
  },
});

export default NewUserForm;
