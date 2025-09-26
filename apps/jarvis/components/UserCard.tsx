import React from "react";
import { StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import UserAvatar from "./UserAvatar";

interface UserCardProps {
  data: {
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    mobileNumber: string | null;
  };
  style?: StyleProp<ViewStyle>;
}

const UserCard = React.memo(({ data }: UserCardProps) => {
  return (
    <View style={styles.container}>
      <UserAvatar
        imageSize={40}
        image={require("@/assets/images/demo/male-default-user.png")}
      ></UserAvatar>
      <View style={styles.right}>
        {data.firstName ? (
          <Text style={styles.name}>
            {data.firstName} {data.lastName}
          </Text>
        ) : (
          <Text style={styles.name}>--No Name--</Text>
        )}
        {data.email && <Text style={styles.subtitle}>{data.email} </Text>}
        {data.mobileNumber && (
          <Text style={styles.subtitle}>+91 {data.mobileNumber} </Text>
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  right: {
    display: "flex",
    flexDirection: "column",
  },
  name: {
    fontSize: 14,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 12,
  },
});

export default UserCard;
