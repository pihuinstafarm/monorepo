import React, { useEffect, useState } from "react";
import BookingDetail from "./BookingDetail";
import BookingGuestInfo from "./BookingGuestInfo";
import BookingPropertyInfo from "./BookingPropertyInfo";
import BookingPaymentPlan from "./BookingPaymentPlan";
import { usePopup } from "@/store/loadingPopupStore";
import { StyleSheet, View } from "react-native";
import { randomUUID } from "expo-crypto";
import localStorage from "@/lib/localStorage";
import { useBookings } from "@/store/bookingStore";
import { NewBookingData, PaymentData } from "@/types";
import { useDateInfo } from "@/store/dateInfoStore";
interface BookingFormProps {
  closeCallback: () => void;
}

enum FormPage {
  DETAILS,
  GUEST_INFO,
  PROPERTY_INFO,
  PAYMENT_PLAN,
}

const defaultNewBooking: NewBookingData = {
  id: randomUUID(),
  adultCount: 1,
  childrenCount: 0,
  infantCount: 0,
  propertyId: "",
  checkinDate: "",
  checkoutDate: "",
  bookingSource: "",
  customerId: "",
  customer: {
    id: randomUUID(),
    firstName: "",
    lastName: "",
    mobileNumber: "",
    dob: "",
    gender: "Male",
    email: "",
  },
  bookingType: "Offline",
  // bookingCreatorId: "",
  bookingRemarks: "",
  specialRequests: "",

  rentalCharge: 0,
  extraGuestCharge: 0,
  ownerDiscount: 0,
  multipleNightsDiscount: 0,
  couponDiscount: 0,
  totalDiscount: 0,
  gstAmount: 0,
  gstPercentage: 0,
  otaCommission: 0,
  paymentGatewayCharge: 0,
  netOwnerRevenue: 0,
  payments: [],
};

const BookingForm = React.memo(
  ({ closeCallback: _closeCallback }: BookingFormProps) => {
    const [page, setPage] = useState<FormPage>(FormPage.DETAILS);
    const { createBooking, savePaymentPlan } = useBookings();
    const popup = usePopup();
    const [newBooking, _updateNewBooking] =
      useState<NewBookingData>(defaultNewBooking);
    const dateInfo = useDateInfo();

    const [initialized, setInitialized] = useState<boolean>(false);

    // Save data locally on update
    const updateNewBooking = (data: NewBookingData) => {
      if (initialized) {
        localStorage.storeBookingForm(data);
        _updateNewBooking(data);
      }
    };

    const loadData = async () => {
      if (!initialized) {
        const res = await localStorage.getBookingForm();
        if (res) {
          _updateNewBooking(res);
        }
        setInitialized(true);
      }
    };

    const resetForm = async () => {
      localStorage.storeBookingForm(null);
      localStorage.storeSearchedCustomers(null);
      _updateNewBooking(defaultNewBooking);
    };

    const closeCallback = (noPopup?: boolean) => {
      if (page === FormPage.PAYMENT_PLAN && !noPopup) {
        popup.setConfirm(
          "All payment information will be reset! Are you sure you want to close?",
          _closeCallback
        );
      } else {
        _closeCallback();
      }
    };

    useEffect(() => {
      loadData();
    }, []);

    const handleSubmit = () => {
      if (page === FormPage.DETAILS) {
        if (
          newBooking.adultCount < 1 ||
          newBooking.childrenCount < 0 ||
          newBooking.infantCount < 0
        ) {
          return popup.setError("Invalid number of guests.");
        }
        if (!newBooking.customer?.mobileNumber?.length) {
          return popup.setError("Enter guest phone number.");
        }
        if (!newBooking.propertyId) {
          return popup.setError("Select a property.");
        }
        setPage(FormPage.GUEST_INFO);
      } else if (page === FormPage.GUEST_INFO) {
        if (newBooking.customerId) {
          // do nothing
        } else if (newBooking.customer) {
          if (!newBooking.customer.firstName || !newBooking.customer.lastName) {
            return popup.setError("Please enter guest info.");
          } else if (!newBooking.customer.email) {
            return popup.setError("Please enter guest email.");
          } else if (!newBooking.customer.dob) {
            return popup.setError("Please select guest's date of birth.");
          } else if (!newBooking.customer.mobileNumber) {
            return popup.setError("Please enter guest's contact.");
          }
        } else {
          return popup.setError("Please enter guest info.");
        }
        setPage(FormPage.PROPERTY_INFO);
      } else if (page === FormPage.PROPERTY_INFO) {
        if (!newBooking.checkinDate || !newBooking.checkoutDate) {
          return popup.setError("Please select checkin and checkout dates.");
        } else if (!newBooking.bookingSource) {
          return popup.setError("Please select booking source.");
        }
        setPage(FormPage.PAYMENT_PLAN);
      } else if (page === FormPage.PAYMENT_PLAN) {
        popup.setConfirm("Confirm to create this booking.", async () => {
          popup.setLoading("Creating booking...");
          const res = await createBooking(newBooking, false);
          if (res) {
            popup.setLoading("Saving Payment Plan...");
            if (newBooking.payments) {
              const res1 = await savePaymentPlan(
                res.id,
                newBooking.payments,
                false
              );
            }
            popup.setSuccess("Booking has been created.");
          }
          if (res) {
            resetForm();
            dateInfo.resetProperty(res.propertyId);
            closeCallback(true);
          }
        });
      }
    };

    const handleBack = () => {
      if (page === FormPage.GUEST_INFO) setPage(FormPage.DETAILS);
      else if (page === FormPage.PROPERTY_INFO) setPage(FormPage.GUEST_INFO);
      else if (page === FormPage.PAYMENT_PLAN) {
        popup.setConfirm(
          "All payment data will be reset! Do you want to go back?",
          () => {
            updateNewBooking({
              ...newBooking,
              payments: [],
            });
            setPage(FormPage.PROPERTY_INFO);
          }
        );
      }
    };

    if (!initialized) {
      return null;
    }

    if (page === FormPage.DETAILS) {
      return (
        <View>
          <BookingDetail
            data={newBooking}
            update={updateNewBooking}
            resetForm={async () =>
              popup.setConfirm(
                "Are you sure you want to reset the booking form?",
                resetForm
              )
            }
            closeCallback={closeCallback}
            handleSubmit={handleSubmit}
          />
        </View>
      );
    }

    if (page === FormPage.GUEST_INFO) {
      return (
        <BookingGuestInfo
          data={newBooking}
          update={updateNewBooking}
          closeCallback={closeCallback}
          handleSubmit={handleSubmit}
          handleBack={handleBack}
        />
      );
    }

    if (page === FormPage.PROPERTY_INFO) {
      return (
        <BookingPropertyInfo
          data={newBooking}
          update={updateNewBooking}
          closeCallback={closeCallback}
          handleSubmit={handleSubmit}
          handleBack={handleBack}
        />
      );
    }

    if (page === FormPage.PAYMENT_PLAN) {
      return (
        <BookingPaymentPlan
          data={newBooking}
          update={updateNewBooking}
          closeCallback={closeCallback}
          handleSubmit={handleSubmit}
          handleBack={handleBack}
        />
      );
    }
    return null;
  }
);

const styles = StyleSheet.create({});

export default BookingForm;
