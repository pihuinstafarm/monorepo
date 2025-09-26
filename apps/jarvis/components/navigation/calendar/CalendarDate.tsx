import {
  DynamicStyleText,
  DynamicStyleView,
} from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import { DateTime } from "luxon";
import React, { useEffect, useMemo, useRef } from "react";
import { StyleSheet, View, Text, Pressable } from "react-native";
import { DateSelectionState, DateState, DateInfo } from "@/types";
import { useProperties } from "@/store/propertyStore";
import { useDateInfo } from "@/store/dateInfoStore";
import { usePopup } from "@/store/loadingPopupStore";

interface CalendarDateProps {
  date: Date;
  showPrice?: boolean;
  hidden?: boolean;
  handleClick?: (date: Date) => void;
  selectionState?: DateSelectionState;
  propertyId?: string;
}

const CalendarDate = React.memo(
  ({
    date: _date,
    showPrice,
    hidden,
    handleClick,
    selectionState,
    propertyId,
  }: CalendarDateProps) => {
    const colors = useColors();
    const { getDateStatus } = useProperties();
    const { getDateInfo } = useDateInfo();
    const popup = usePopup();
    const hasRequestedData = useRef(false);

    const dateInfo = getDateInfo(_date, propertyId);
    const date = DateTime.fromJSDate(_date);

    // Debug logging to understand price issues
    useEffect(() => {
      if (propertyId && showPrice) {
        console.log(`CalendarDate Debug - Date: ${date.toISODate()}, Price: ${dateInfo.price}, Status: ${dateInfo.status}`);
      }
    }, [dateInfo.price, dateInfo.status, propertyId, showPrice]);

    useEffect(() => {
      if (propertyId && !hasRequestedData.current) {
        // Only fetch if we don't have price data and haven't already requested it
        if (!dateInfo.price && dateInfo.status === DateState.LOADING) {
          hasRequestedData.current = true;
          getDateStatus(propertyId, _date).catch(() => {
            // Reset the flag on error so we can retry
            hasRequestedData.current = false;
          });
        }
      }
    }, [propertyId, _date]);

    const dynamicStyles = useMemo<DynamicStyleView>(() => {
      return {
        container: [
          styles.container,
          {
            marginBottom: showPrice ? 15 : 0,
          },
        ],
        dateContainer: [
          styles.dateContainer,
          {
            backgroundColor:
              selectionState !== DateSelectionState.NONE
                ? colors.tertiary400
                : dateInfo.status === DateState.BOOKED
                  ? colors.primary200
                  : dateInfo.status === DateState.BLOCKED
                    ? colors.primary200
                    : hidden
                      ? colors.error400
                      : colors.info400,
            opacity: hidden ? 0 : 100,
          },
        ],
        leftConnector: [
          styles.leftConnector,
          {
            backgroundColor: colors.tertiary400,
            display:
              selectionState === DateSelectionState.MIDDLE ||
              selectionState === DateSelectionState.END
                ? "flex"
                : "none",
          },
        ],
        rightConnector: [
          styles.rightConnector,
          {
            backgroundColor: colors.tertiary400,
            display:
              selectionState === DateSelectionState.MIDDLE ||
              selectionState === DateSelectionState.START
                ? "flex"
                : "none",
          },
        ],
      };
    }, [colors, dateInfo, hidden, selectionState, showPrice]);

    const dynamicStylesText = useMemo<DynamicStyleText>(() => {
      return {
        dateText: [styles.dateText, { color: colors.white }],
        priceText: [
          styles.priceText,
          { opacity: dateInfo.status === DateState.HIDDEN ? 0 : 100 },
        ],
      };
    }, [colors, dateInfo]);

    return (
      <View style={dynamicStyles.container}>
        {!hidden && (
          <>
            <View style={dynamicStyles.leftConnector}></View>
            <View style={dynamicStyles.rightConnector}></View>
          </>
        )}
        <Pressable
          onPress={() => {
            if (handleClick) handleClick(_date);
          }}
        >
          <View style={dynamicStyles.dateContainer}>
            <Text style={dynamicStylesText.dateText}>
              {date.toLocaleString({ day: "2-digit" })}
            </Text>
            {showPrice && !hidden && (
              <Text style={dynamicStylesText.priceText}>
                {dateInfo.price !== null && dateInfo.price !== undefined ? `₹${dateInfo.price}` : '₹0'}
              </Text>
            )}
          </View>
        </Pressable>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  priceText: {
    fontSize: 11,
    fontWeight: "bold",
    textAlign: "center",
    position: "absolute",
    top: "102%",
  },
  dateContainer: {
    height: 30,
    width: 30,
    borderRadius: 100,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  dateText: {
    fontSize: 14,
    fontWeight: "bold",
  },
  leftConnector: {
    position: "absolute",
    height: 7,
    width: "50%",
    right: "50%",
    zIndex: 0,
    elevation: 0,
  },
  rightConnector: {
    position: "absolute",
    height: 7,
    width: "50%",
    left: "50%",
    zIndex: 0,
    elevation: 0,
  },
});

export default CalendarDate;
