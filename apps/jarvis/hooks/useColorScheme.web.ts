// NOTE: The default React Native styling doesn't support server rendering.
// Server rendered styles should not change between the first render of the HTML
// and the first render on the client. Typically, web developers will use CSS media queries
// to render different styles on the client and server, these aren't directly supported in React Native

import { Colors } from "@/constants/Colors";
import React from "react";

// but can be achieved using a styling library like Nativewind.
export function useColorScheme() {
  return "light";
}

const useColors = () => {
  const darkMode = useColorScheme() === "dark";
  const colors = React.useMemo(() => {
    return darkMode ? Colors.dark : Colors.light;
  }, [darkMode]);

  return colors;
};

export { useColors };
