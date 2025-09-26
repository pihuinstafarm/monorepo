import React, { useEffect, useState } from "react";
import { ThemedCard } from "./ThemedCard";
import CardHeading from "./CardHeading";
import { StyleSheet, Text, View } from "react-native";
import Input from "./input/Input";
import localStorage from "@/lib/localStorage";
import { useBookings } from "@/store/bookingStore";
import LoadingIcon from "./icons/LoadingIcon";
import BouncyCheckbox from "react-native-bouncy-checkbox";
import { CustomerData } from "@/types";
import UserCard from "./UserCard";

interface GlobalCustomerSearchProps {
  selectedCustomerId: string | null;
  query: string;
  update: (exisitingCustomer: CustomerData | null) => void;
}

const GlobalCustomerSearch = React.memo(
  ({ query, update, selectedCustomerId }: GlobalCustomerSearchProps) => {
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [searchResults, _setSearchResults] = useState<CustomerData[] | null>(
      null
    ); // null means results loading
    const [initialized, setInitialized] = useState<boolean>(false);

    const { searchCustomers } = useBookings();

    const setSearchResults = (data: CustomerData[] | null) => {
      if (data !== null && data.find((c) => c.id === selectedCustomerId)) {
        // Selected user is in search result, so do nothing
      } else {
        update(null);
      }
      _setSearchResults(data);
    };

    const search = async () => {
      const data = await localStorage.getSearchCustomers();
      if (!initialized) {
        // component initialization:
        // if data in localstorage => use it to initialize
        // else initialize using query prop and use search api
        if (data) {
          setSearchTerm(data.query);
        } else {
          setSearchResults(null);
          const res = await searchCustomers(query);
          if (res) {
            setSearchResults(res);
            await localStorage.storeSearchedCustomers({
              query: query,
              result: res,
            });
          } else {
            setSearchResults([]);
            await localStorage.storeSearchedCustomers(null);
          }
          setSearchTerm(query);
        }
        setInitialized(true);
      } else {
        // component already initalized
        // safeguard: check if the query string is already in localstorage
        // else use the search api
        if (data?.query !== searchTerm) {
          setSearchResults(null);
          const res = await searchCustomers(searchTerm);
          if (res) {
            setSearchResults(res);
            await localStorage.storeSearchedCustomers({
              query: searchTerm,
              result: res,
            });
          } else {
            setSearchResults([]);
            await localStorage.storeSearchedCustomers(null);
          }
        } else {
          setSearchResults(data.result);
        }
      }
    };

    useEffect(() => {
      if (initialized) {
        setSearchResults(null);
        const timeout = setTimeout(search, 500);
        return () => clearTimeout(timeout);
      } else {
        search();
      }
    }, [searchTerm]);

    return (
      <View style={styles.container}>
        <CardHeading
          title="Global Customer Search"
          subtitle="Search Users using Name, Phone Numbers, email"
        ></CardHeading>
        <Input
          value={searchTerm}
          updateValue={setSearchTerm}
          placeholder="Search Users..."
        ></Input>
        {/* <Text>{String(initialized)}</Text>
        <Text>{JSON.stringify(searchResults)}</Text> */}
        {!searchResults ? (
          <View style={styles.loadingContainer}>
            <LoadingIcon size={15} color="black" />
          </View>
        ) : searchResults.length === 0 ? (
          <Text style={styles.centerText}>No results.</Text>
        ) : (
          searchResults.map((customer) => (
            <View style={styles.row}>
              <BouncyCheckbox
                isChecked={selectedCustomerId === customer.id}
                useBuiltInState={false}
                onPress={() => update(customer)}
              />
              <UserCard data={customer} />
            </View>
          ))
        )}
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
  loadingContainer: {
    paddingTop: 20,
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    alignItems: "center",
    flex: 1,
  },
  centerText: {
    textAlign: "center",
  },
  row: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
  },
});

export default GlobalCustomerSearch;
