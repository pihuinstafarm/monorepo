import { Charge, ChargeType } from "@/types";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import EditInvoiceCharge from "./EditInvoiceCharge";
import { randomUUID } from "@/lib/crypto";
import { useDateInfo } from "@/store/dateInfoStore";
import { DateTime } from "luxon";
import { usePopup } from "@/store/loadingPopupStore";
import LoadingIcon from "../icons/LoadingIcon";
import Input from "../input/Input";
import { parseStringToNumber, sortByChargeType } from "@/constants/common";
import BouncyCheckbox from "react-native-bouncy-checkbox";

interface EditRentProps {
  data: {
    propertyId: string;
    checkinDate: Date | null;
    checkoutDate: Date | null;
  };
  invoiceCharges: Charge[] | null;
  update: (d: Charge[]) => void;
}

const EditRent = React.memo(
  ({
    data: { checkinDate, checkoutDate, propertyId },
    update,
    invoiceCharges,
  }: EditRentProps) => {
    const { getDateInfo } = useDateInfo();
    const popup = usePopup();
    const rentCharges = invoiceCharges?.filter(
      (c) => c.type === ChargeType.RENT
    );
    const [showDayWise, _setShowDayWise] = useState<boolean>(false);

    const [daywise, setDaywise] =
      useState<{ dayString: string; price: number }[]>();

    const setShowDayWise = (checked: boolean) => {
      _setShowDayWise(checked);
      if (checked && daywise) {
        const total = daywise.reduce((ac, c) => ac + c.price, 0);
        updateRentCharge({ title: null, amount: total });
      }
    };

    useEffect(() => {
      const start = checkinDate && DateTime.fromJSDate(checkinDate);
      const end = checkoutDate && DateTime.fromJSDate(checkoutDate);
      if (start && end && start.isValid && end.isValid) {
        const diff = end.diff(start, "days").days;
        setDaywise(
          Array.from({ length: diff }).map((_, i) => {
            const date = start.plus({ day: i });
            return {
              dayString: date.toFormat("LLL dd"),
              price: getDateInfo(date.toJSDate(), propertyId).price || 0,
            };
          })
        );
      } else {
        popup.setError("Invalid Checkin and Checkout dates.");
        setDaywise([]);
      }
    }, []);

    const updateDayPrice = (dateString: string, data: string) => {
      const newPrice = data.length ? parseStringToNumber(data) : 0;
      if (newPrice !== null) {
        setDaywise(
          daywise?.map((d) => {
            if (d.dayString === dateString) {
              const dayWiseTotal = daywise.reduce((ac, c) => ac + c.price, 0);
              updateRentCharge({
                title: null,
                amount: dayWiseTotal - d.price + newPrice,
              });
              return { ...d, price: newPrice };
            }
            return d;
          })
        );
      }
    };

    const updateRentCharge = ({
      title,
      amount,
    }: {
      title: string | null; // If null, dont update the title value
      amount: number;
    }) => {
      const charge: Charge = {
        id: randomUUID(),
        title: title
          ? title
          : rentCharges && rentCharges.length
            ? rentCharges[0].title
            : "",
        amount,
        type: ChargeType.RENT,
        isRefundable: false,
      };
      if (invoiceCharges) {
        update(
          [
            ...invoiceCharges.filter((i) => i.type !== ChargeType.RENT),
            charge,
          ].sort(sortByChargeType)
        );
      } else {
        update([charge]);
      }
    };

    if (!rentCharges) {
      return <Text>Sorry! Could not generate Invoice...</Text>;
    }

    return (
      <View style={styles.container}>
        {rentCharges.length === 1 ? (
          rentCharges.map((c) => (
            <EditInvoiceCharge
              charge={c}
              update={updateRentCharge}
              disableAmountEditing={showDayWise}
            />
          ))
        ) : (
          <EditInvoiceCharge
            charge={{
              id: "",
              title: "",
              amount: 0,
              isRefundable: false,
              type: ChargeType.RENT,
            }}
            update={updateRentCharge}
            disableAmountEditing={showDayWise}
          />
        )}
        <View style={styles.row}>
          <BouncyCheckbox onPress={setShowDayWise} />
          <Text style={styles.text}>Use Day wise breakup</Text>
        </View>
        {showDayWise ? (
          daywise ? (
            <View style={styles.column}>
              {daywise.map(({ dayString, price }) => (
                <View style={styles.rightAlignedRow}>
                  <Text style={styles.text}>{dayString}</Text>
                  <View>
                    <Input
                      value={price === 0 ? "" : price.toString()}
                      updateValue={(d) => updateDayPrice(dayString, d)}
                    />
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <LoadingIcon />
          )
        ) : null}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    gap: 15,
  },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: 5,
  },
  rightAlignedRow: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 10,
  },
  row: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
  },
  text: {
    fontSize: 16,
  },
});

export default EditRent;
