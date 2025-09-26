import { useLocalSearchParams } from "expo-router";

export type NavigationScreenOptions =
  | "Home"
  | "Listings"
  | "Calendar"
  | "Profile";

export type NavigationScreenLocalSearchParams = {
  tab: NavigationScreenOptions;
};

export function useNavigationTabs(): NavigationScreenOptions {
  const { tab } = useLocalSearchParams<NavigationScreenLocalSearchParams>();

  if (tab === "Listings") return "Listings";
  if (tab === "Calendar") return "Calendar";
  if (tab === "Profile") return "Profile";
  return "Home";
}
