import React from "react";
import { StyleSheet, View, Text } from "react-native";

interface DecoratorTextProps {
  message: string[];
}

const DecoratorText = React.memo(({ message }: DecoratorTextProps) => {
  return (
    <View style={styles.container}>
      {message.map((text, index) => (
        <Text style={styles.text} key={index}>
          {text}
        </Text>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {},
  text: {
    fontSize: 70,
    fontFamily: "Jersey25",
    color: "#ffffff",
    wordWrap: "wrap",
  },
});

export default DecoratorText;
