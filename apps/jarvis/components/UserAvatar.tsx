import React from "react";
import { ImageSourcePropType, StyleSheet, View, Image } from "react-native";

interface UserAvatarProps {
  image: ImageSourcePropType;
  imageSize?: number;
}

const UserAvatar = React.memo(({ image, imageSize }: UserAvatarProps) => {
  return (
    <View style={styles.imageContainer}>
      <Image
        style={[styles.image, { height: imageSize, width: imageSize }]}
        source={image}
      ></Image>
    </View>
  );
});

const styles = StyleSheet.create({
  imageContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: 48,
    height: 48,
    borderRadius: 100,
  },
});

export default UserAvatar;
