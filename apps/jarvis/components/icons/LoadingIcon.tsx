import React, { useEffect, useRef } from "react";
import { Path, Svg, G } from "react-native-svg";
import {
  Animated,
  Easing,
  StyleProp,
  ViewProps,
  ViewStyle,
} from "react-native";

interface LoadingIconProps {
  size?: number;
  color?: string;
  style?: StyleProp<ViewProps>;
}

const ASvg = Animated.createAnimatedComponent(Svg);

const LoadingIcon = React.memo(({ size, color, style }: LoadingIconProps) => {
  const rotation = useRef(new Animated.Value(0));

  useEffect(() => {
    Animated.loop(
      Animated.timing(rotation.current, {
        toValue: 360,
        duration: 800,
        easing: Easing.linear,
        useNativeDriver: false,
      })
    ).start();
  }, []);

  const rotateStyle: StyleProp<ViewStyle> = [
    {
      transform: [
        {
          rotate: rotation.current.interpolate({
            inputRange: [0, 360],
            outputRange: ["0deg", "360deg"],
          }),
        },
      ],
    },
    style,
  ];

  return (
    <ASvg
      height={size ? size : 30}
      width={size ? size : 30}
      fill={color ? color : "#ffffff"}
      viewBox="0 0 1024 1024"
      style={rotateStyle}
      collapsable={false}
    >
      <G id="SVGRepo_bgCarrier" strokeWidth="12"></G>
      <G
        id="SVGRepo_tracerCarrier"
        strokeLinecap="round"
        strokeLinejoin="round"
      ></G>
      <G id="SVGRepo_iconCarrier">
        <Path d="M512 1024c-69.1 0-136.2-13.5-199.3-40.2C251.7 958 197 921 150 874c-47-47-84-101.7-109.8-162.7C13.5 648.2 0 581.1 0 512c0-19.9 16.1-36 36-36s36 16.1 36 36c0 59.4 11.6 117 34.6 171.3 22.2 52.4 53.9 99.5 94.3 139.9 40.4 40.4 87.5 72.2 139.9 94.3C395 940.4 452.6 952 512 952c59.4 0 117-11.6 171.3-34.6 52.4-22.2 99.5-53.9 139.9-94.3 40.4-40.4 72.2-87.5 94.3-139.9C940.4 629 952 571.4 952 512c0-59.4-11.6-117-34.6-171.3a440.45 440.45 0 0 0-94.3-139.9 437.71 437.71 0 0 0-139.9-94.3C629 83.6 571.4 72 512 72c-19.9 0-36-16.1-36-36s16.1-36 36-36c69.1 0 136.2 13.5 199.3 40.2C772.3 66 827 103 874 150c47 47 83.9 101.8 109.7 162.7 26.7 63.1 40.2 130.2 40.2 199.3s-13.5 136.2-40.2 199.3C958 772.3 921 827 874 874c-47 47-101.8 83.9-162.7 109.7-63.1 26.8-130.2 40.3-199.3 40.3z"></Path>
      </G>
    </ASvg>
  );
});

export default LoadingIcon;
