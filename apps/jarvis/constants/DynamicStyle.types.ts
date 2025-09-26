import { StyleProp, TextStyle, ViewStyle } from "react-native";

export interface DynamicStyleView {
  [key: string]: StyleProp<ViewStyle>;
}

export interface DynamicStyleText {
  [key: string]: StyleProp<TextStyle>;
}

export interface DynamicStyle<T> {
  [key: string]: StyleProp<T>[];
}
