import { sortById } from "@/constants/common";
import {
  _PropertyData,
  BankDetail,
  CustomFeesData,
  DefaultPricing,
  Property,
  PropertyData,
  PropertyDataWithRole,
  PropertyTypeData,
  TaxOption,
  UserData,
  UserRole,
  PropertyDiscountPlanData,
  DiscountPlanValueData,
  CouponData,
  PropertyCouponData,
  PropertyCouponWithDetailsData,
  CouponCalculationResult,
  DateState,
} from "@/types";
import { PropertyController } from "@/api/properties";
import { DiscountController } from "@/api/discount";
import { CouponController } from "@/api/coupon";
import { BookingController } from "@/api/bookings";
import { useEffect, useMemo, useState } from "react";
import { create } from "zustand";
import { usePopup } from "./loadingPopupStore";
import { DateTime } from "luxon";
import { useDateInfo } from "./dateInfoStore";
import { getAuth } from "firebase/auth";
import { handleError } from "@/api/api";
import { useUser } from "./userStore";
interface PropertyInStore extends PropertyData {
  role: UserRole;
  propertyOwners?: UserData[];
  propertyManagers?: UserData[];
  propertyCaretakers?: UserData[];
  discountPlans?: PropertyDiscountPlanData[];
  coupons?: PropertyCouponWithDetailsData[];
}

interface PropertyStore {
  properties: PropertyInStore[];
  propertyTypes: PropertyTypeData[];
  bankDetails: BankDetail[];
  actions: {
    loadData: (properties: PropertyDataWithRole[]) => void;
    loadPropertyTypes: (propertyTypes: PropertyTypeData[]) => void;
    loadBankDetails: (details: BankDetail[]) => void;
    updateOneProperty: (data: PropertyInStore) => void;
    updatePropertyDiscountPlans: (propertyId: string, discountPlans: PropertyDiscountPlanData[]) => void;
    updatePropertyCoupons: (propertyId: string, coupons: PropertyCouponWithDetailsData[]) => void;
  };
}

const usePropertyStore = create<PropertyStore>((set) => ({
  properties: [],
  bankDetails: [],
  propertyTypes: [],
  actions: {
    loadData: (properties: PropertyDataWithRole[]) => {
      set((state) => ({
        properties: properties.sort(sortById),
      }));
    },
    loadPropertyTypes(propertyTypes) {
      set(() => ({
        propertyTypes,
      }));
    },
    loadBankDetails: (details: BankDetail[]) =>
      set((state) => ({
        bankDetails: details.sort(sortById),
      })),
    updateOneProperty: (data) =>
      set((state) => {
        return {
          properties: [
            ...state.properties.filter((p) => p.id !== data.id),
            { ...data },
          ].sort(sortById),
        };
      }),
    updatePropertyDiscountPlans: (propertyId: string, discountPlans: PropertyDiscountPlanData[]) =>
      set((state) => {
        return {
          properties: state.properties.map((property) => {
            if (property.id === propertyId) {
              return { ...property, discountPlans };
            }
            return property;
          }),
        };
      }),
    updatePropertyCoupons: (propertyId: string, coupons: PropertyCouponWithDetailsData[]) =>
      set((state) => {
        return {
          properties: state.properties.map((property) => {
            if (property.id === propertyId) {
              return { ...property, coupons };
            }
            return property;
          }),
        };
      }),
  },
}));

export const useProperties = () => {
  const popup = usePopup();
  const properties = usePropertyStore((state) => state.properties);
  // SIMPLE_AUTH_APP_BEGIN
  // Comment out console log to reduce noise before authentication
  // console.log("properties ki length - ", properties.length)
  // SIMPLE_AUTH_APP_END
  const { user } = useUser();

  // const ownedProperties = useMemo(
  //   () => properties.filter((p) => p.role === "Owner"),
  //   [properties]
  // );
  // const managedProperties = useMemo(
  //   () => properties.filter((p) => p.role === "Manager"),
  //   [properties]
  // );
  // const caretookProperties = useMemo(
  //   () => properties.filter((p) => p.role === "Caretaker"),
  //   [properties]
  // );

  const allProperties = useMemo(() => {
    const idMap = new Map<string, boolean>();
    const merged: Omit<typeof properties[number], "role">[] = [];
    // const all = [...ownedProperties, ...managedProperties, ...caretookProperties];
    const all = properties;
    all.forEach(({ role, ...property }) => {
      if (!idMap.has(property.id)) {
        idMap.set(property.id, true);
        merged.push(property); // role removed
      }
    });
    return merged;
  // }, [ownedProperties, managedProperties, caretookProperties]);
}, [properties]);
  const propertyTypes = usePropertyStore((state) => state.propertyTypes);

  // Discount Plan Functions
  const getDiscountPlans = async (propertyId: string): Promise<PropertyDiscountPlanData[] | false> => {
    const property = getProperty(propertyId);
    try {
      if (!property) {
        throw new Error("This property does not exist.");
      }
      if (property.discountPlans !== undefined) {
        return property.discountPlans;
      }
      const res = await new DiscountController().getDiscountPlansDb(propertyId);
      actions.updatePropertyDiscountPlans(propertyId, res);
      return res;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      if (property) {
        actions.updatePropertyDiscountPlans(propertyId, []);
      }
      return false;
    }
  };

  const createDiscountPlan = async (
    propertyId: string,
    name: string,
    isActive: boolean
  ): Promise<boolean> => {
    try {
      const property = getProperty(propertyId);
      if (!property) {
        throw new Error("This property does not exist.");
      }
      const newDiscountPlan = await new DiscountController().createDiscountPlanDb(
        propertyId,
        name,
        isActive
      );
      
      // Update the property's discount plans
      const currentPlans = property.discountPlans || [];
      actions.updatePropertyDiscountPlans(propertyId, [...currentPlans, newDiscountPlan]);
      popup.setSuccess("Discount plan created successfully.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const updateDiscountPlan = async (
    id: string,
    name: string,
    isActive: boolean
  ): Promise<boolean> => {
    try {
      const updatedPlan = await new DiscountController().updateDiscountPlanDb(id, name, isActive);
      
      // Find the property that contains this discount plan
      const property = properties.find((p) => 
        p.discountPlans?.some(plan => plan.discountPlanId === id)
      );
      
      if (property) {
        const updatedPlans = property.discountPlans?.map(plan => 
          plan.discountPlanId === id ? updatedPlan : plan
        ) || [];
        actions.updatePropertyDiscountPlans(property.id, updatedPlans);
      }
      
      popup.setSuccess("Discount plan updated successfully.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const deleteDiscountPlan = async (id: string): Promise<boolean> => {
    try {
      await new DiscountController().deleteDiscountPlanDb(id);
      
      // Find the property that contains this discount plan and remove it
      const property = properties.find((p) => 
        p.discountPlans?.some(plan => plan.discountPlanId === id)
      );
      
      if (property) {
        const updatedPlans = property.discountPlans?.filter(plan => 
          plan.discountPlanId !== id
        ) || [];
        actions.updatePropertyDiscountPlans(property.id, updatedPlans);
      }
      
      popup.setSuccess("Discount plan deleted successfully.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const addDiscountPlanValue = async (
    discountPlanId: string,
    minDays: number,
    discountPercentage?: number,
    flatDiscount?: number
  ): Promise<boolean> => {
    try {
      const newValue = await new DiscountController().addDiscountPlanValueDb(
        discountPlanId,
        minDays,
        discountPercentage,
        flatDiscount
      );
      
      // Find the property that contains this discount plan and update it
      const property = properties.find((p) => 
        p.discountPlans?.some(plan => plan.discountPlanId === discountPlanId)
      );
      
      if (property) {
        const updatedPlans = property.discountPlans?.map(plan => {
          if (plan.discountPlanId === discountPlanId) {
            return {
              ...plan,
              values: [...plan.values, newValue]
            };
          }
          return plan;
        }) || [];
        actions.updatePropertyDiscountPlans(property.id, updatedPlans);
      }
      
      popup.setSuccess("Discount value added successfully.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const updateDiscountPlanValue = async (
    id: string,
    minDays: number,
    discountPercentage?: number,
    flatDiscount?: number
  ): Promise<boolean> => {
    try {
      const updatedValue = await new DiscountController().updateDiscountPlanValueDb(
        id,
        minDays,
        discountPercentage,
        flatDiscount
      );
      
      // Find the property that contains this discount plan value and update it
      const property = properties.find((p) => 
        p.discountPlans?.some(plan => 
          plan.values.some(value => value.id === id)
        )
      );
      
      if (property) {
        const updatedPlans = property.discountPlans?.map(plan => ({
          ...plan,
          values: plan.values.map(value => 
            value.id === id ? updatedValue : value
          )
        })) || [];
        actions.updatePropertyDiscountPlans(property.id, updatedPlans);
      }
      
      popup.setSuccess("Discount value updated successfully.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const deleteDiscountPlanValue = async (id: string): Promise<boolean> => {
    try {
      await new DiscountController().deleteDiscountPlanValueDb(id);
      
      // Find the property that contains this discount plan value and remove it
      const property = properties.find((p) => 
        p.discountPlans?.some(plan => 
          plan.values.some(value => value.id === id)
        )
      );
      
      if (property) {
        const updatedPlans = property.discountPlans?.map(plan => ({
          ...plan,
          values: plan.values.filter(value => value.id !== id)
        })) || [];
        actions.updatePropertyDiscountPlans(property.id, updatedPlans);
      }
      
      popup.setSuccess("Discount value deleted successfully.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  // Coupon Functions
  const getPropertyCoupons = async (propertyId: string): Promise<PropertyCouponWithDetailsData[] | false> => {
    const property = getProperty(propertyId);
    try {
      if (!property) {
        throw new Error("This property does not exist.");
      }

      if (property.coupons) {
        return property.coupons;
      }

      const coupons = await new CouponController().getPropertyCouponsDb(propertyId);
      actions.updatePropertyCoupons(propertyId, coupons);
      return coupons;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const createCoupon = async (
    name: string,
    code: string,
    discountPercentage?: number,
    flatDiscount?: number,
    minBookingAmount?: number,
    maxDiscountAmount?: number,
    applicableDays?: string[],
    isActive?: boolean,
    maxUses?: number
  ): Promise<boolean> => {
    try {
      await new CouponController().createCouponDb(
        name,
        code,
        discountPercentage,
        flatDiscount,
        minBookingAmount,
        maxDiscountAmount,
        applicableDays,
        isActive,
        maxUses
      );
      popup.setSuccess("Coupon created successfully.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const updateCoupon = async (
    id: string,
    name?: string,
    code?: string,
    discountPercentage?: number,
    flatDiscount?: number,
    minBookingAmount?: number,
    maxDiscountAmount?: number,
    applicableDays?: string[],
    isActive?: boolean,
    maxUses?: number
  ): Promise<boolean> => {
    try {
      await new CouponController().updateCouponDb(
        id,
        name,
        code,
        discountPercentage,
        flatDiscount,
        minBookingAmount,
        maxDiscountAmount,
        applicableDays,
        isActive,
        maxUses
      );
      popup.setSuccess("Coupon updated successfully.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const deleteCoupon = async (id: string): Promise<boolean> => {
    try {
      await new CouponController().deleteCouponDb(id);
      popup.setSuccess("Coupon deleted successfully.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const addPropertyCoupon = async (
    propertyId: string,
    couponId: string,
    allowed?: boolean
  ): Promise<boolean> => {
    try {
      await new CouponController().addPropertyCouponDb(propertyId, couponId, allowed);
      
      // Refresh property coupons
      const updatedCoupons = await new CouponController().getPropertyCouponsDb(propertyId);
      actions.updatePropertyCoupons(propertyId, updatedCoupons);
      
      popup.setSuccess("Coupon added to property successfully.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const updatePropertyCoupon = async (
    propertyId: string,
    couponId: string,
    allowed: boolean
  ): Promise<boolean> => {
    try {
      await new CouponController().updatePropertyCouponDb(propertyId, couponId, allowed);
      
      // Refresh property coupons
      const updatedCoupons = await new CouponController().getPropertyCouponsDb(propertyId);
      actions.updatePropertyCoupons(propertyId, updatedCoupons);
      
      popup.setSuccess("Property coupon updated successfully.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const removePropertyCoupon = async (
    propertyId: string,
    couponId: string
  ): Promise<boolean> => {
    try {
      await new CouponController().removePropertyCouponDb(propertyId, couponId);
      
      // Refresh property coupons
      const updatedCoupons = await new CouponController().getPropertyCouponsDb(propertyId);
      actions.updatePropertyCoupons(propertyId, updatedCoupons);
      
      popup.setSuccess("Coupon removed from property successfully.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const calculateCouponDiscount = async (
    propertyId: string,
    couponCode: string,
    bookingAmount: number,
    bookingDays: number
  ): Promise<CouponCalculationResult | false> => {
    try {
      const result = await new CouponController().calculateCouponDiscountDb(
        propertyId,
        couponCode,
        bookingAmount,
        bookingDays
      );
      return result;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const getAllCoupons = async (): Promise<CouponData[] | false> => {
    try {
      const coupons = await new CouponController().getAllCouponsDb();
      return coupons;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const getUserCoupons = async (): Promise<CouponData[] | false> => {
    try {
      const { user } = useUser();
      if (!user) {
        throw new Error("User not found.");
      }
      const coupons = await new CouponController().getUserCouponsDb(user.id);
      return coupons;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const createNewProperty = async (
    data: Omit<_PropertyData, "id">
  ): Promise<boolean> => {
    try {
      const newProperty = await new PropertyController().createPropertyDb(data);
      actions.updateOneProperty(newProperty);
      popup.setSuccess("Property Created.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const getProperty = (id: string | null): PropertyInStore | undefined => {
    return properties.find((p) => p.id === id);
  };

  const updatePropertyDetail = async (
    id: string,
    _data: Partial<PropertyData>
  ): Promise<boolean> => {
    try {
      const property = await new PropertyController().editPropertyDetailDb(
        id,
        _data
      );
      popup.setSuccess("Details saved.");
      actions.updateOneProperty(property);
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  // const updatePropertyDefaultPricing = async (
  //   id: string,
  //   data: DefaultPricing
  // ): Promise<boolean> => {
  //   try {
  //     const property =
  //       await new PropertyController().updatePropertyDefaultPricingDb(id, data);
  //     popup.setSuccess("Pricing Updated.");
  //     actions.updateOneProperty(property);
  //     dateInfoActions.resetProperty(id);
  //     return true;
  //   } catch (err) {
  //     const errmsg = handleError(err);
  //     popup.setError(errmsg);
  //     return false;
  //   }
  // };

  const getDateStatus = async (
    propertyId: string,
    _date: Date
  ): Promise<void> => {
    try {
      const date = DateTime.fromJSDate(_date);
      const year = date.year;
      const month = date.month;

      const property = properties.find((p) => p.id === propertyId);
      if (!property) {
        throw new Error("This property does not exist.");
      }

      const monthData = await new PropertyController().getDateStatusDb(
        propertyId,
        year,
        month
      );
      dateInfoActions.updateDateInfo(year, month, monthData, propertyId);
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
    }
  };

  const getOwners = async (propertyId: string): Promise<UserData[] | false> => {
    const property = getProperty(propertyId);
    try {
      if (!property) {
        throw new Error("This property does not exist.");
      }
      if (property.propertyOwners !== undefined) {
        return property.propertyOwners;
      }
      const res = await new PropertyController().getPropertyOwners(propertyId);
      actions.updateOneProperty({ ...property, propertyOwners: res });
      return res;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      if (property) {
        actions.updateOneProperty({ ...property, propertyOwners: [] });
      }
      return false;
    }
  };

  const addOwner = async (
    propertyId: string,
    ownerPhoneNumber: string
  ): Promise<boolean> => {
    try {
      const property = getProperty(propertyId);
      if (!property) {
        throw new Error("This property does not exist.");
      }
      const res = await new PropertyController().addPropertyOwner(
        propertyId,
        ownerPhoneNumber
      );
      actions.updateOneProperty({ ...property, propertyOwners: res });
      popup.setSuccess("Added new owner.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const removeOwner = async (
    propertyId: string,
    ownerId: string
  ): Promise<boolean> => {
    try {
      const property = getProperty(propertyId);
      if (!property) {
        throw new Error("This property does not exist.");
      }
      const res = await new PropertyController().removePropertyOwner(
        propertyId,
        ownerId
      );
      actions.updateOneProperty({ ...property, propertyOwners: res });
      popup.setSuccess("Removed owner.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const getManagers = async (
    propertyId: string
  ): Promise<false | UserData[]> => {
    const property = getProperty(propertyId);
    try {
      if (!property) {
        throw new Error("This property does not exist.");
      }
      if (property.propertyManagers !== undefined) {
        return property.propertyManagers;
      }
      const res = await new PropertyController().getPropertyManagers(
        propertyId
      );
      actions.updateOneProperty({ ...property, propertyManagers: res });
      return res;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      if (property) {
        actions.updateOneProperty({ ...property, propertyManagers: [] });
      }
      return false;
    }
  };

  const addManager = async (
    propertyId: string,
    managerPhoneNumber: string
  ): Promise<boolean> => {
    try {
      const property = getProperty(propertyId);
      if (!property) {
        throw new Error("This property does not exist.");
      }

      const res = await new PropertyController().addPropertyManager(
        propertyId,
        managerPhoneNumber
      );
      actions.updateOneProperty({ ...property, propertyManagers: res });
      popup.setSuccess("Added new manager.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const removeManager = async (
    propertyId: string,
    managerId: string
  ): Promise<boolean> => {
    try {
      const property = getProperty(propertyId);
      if (!property) {
        throw new Error("This property does not exist.");
      }
      const res = await new PropertyController().removePropertyManager(
        propertyId,
        managerId
      );
      actions.updateOneProperty({ ...property, propertyManagers: res });
      popup.setSuccess("Removed manager.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const getCaretakers = async (
    propertyId: string
  ): Promise<false | UserData[]> => {
    const property = getProperty(propertyId);
    try {
      if (!property) {
        throw new Error("This property does not exist.");
      }
      if (property.propertyCaretakers !== undefined) {
        return property.propertyCaretakers;
      }
      const res = await new PropertyController().getPropertyCaretakers(
        propertyId
      );
      actions.updateOneProperty({ ...property, propertyCaretakers: res });
      return res;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      if (property) {
        actions.updateOneProperty({ ...property, propertyCaretakers: [] });
      }
      return false;
    }
  };

  const addCaretaker = async (
    propertyId: string,
    caretakerPhoneNumber: string
  ): Promise<boolean> => {
    try {
      const property = getProperty(propertyId);
      if (!property) {
        throw new Error("This property does not exist.");
      }

      const res = await new PropertyController().addPropertyCaretaker(
        propertyId,
        caretakerPhoneNumber
      );
      actions.updateOneProperty({ ...property, propertyCaretakers: res });
      popup.setSuccess("Added new manager.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const removeCaretaker = async (
    propertyId: string,
    caretakerId: string
  ): Promise<boolean> => {
    try {
      const property = getProperty(propertyId);
      if (!property) {
        throw new Error("This property does not exist.");
      }
      const res = await new PropertyController().removePropertyCaretaker(
        propertyId,
        caretakerId
      );
      actions.updateOneProperty({ ...property, propertyCaretakers: res });
      popup.setSuccess("Removed Caretaker.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const reset = async (hardReset?: boolean) => {
    if (!hardReset && properties.length) {
      console.log("stopped reset");
      return;
    }
    console.log("Property Store Reset");
    actions.loadData([]);
    try {
      if (user) {
        const properties = await new PropertyController().getPropertiesDb();
        const propertyTypes =
          await new PropertyController().getPropertyTypesDb();
        actions.loadData(properties);
        actions.loadPropertyTypes(propertyTypes);
      }
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const addCustomPricing = async (
    propertyId: string,
    price: number,
    startDate: string | null,
    endDate: string | null
  ) => {
    try {
      const property = properties.find((p) => p.id === propertyId);
      if (!property) {
        throw new Error("This property does not exist.");
      }
      await new PropertyController().addCustomPricingDb(
        propertyId,
        startDate,
        endDate,
        price
      );
      dateInfoActions.resetProperty(propertyId);
      popup.setSuccess("Price updated for selected dates.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const blockDates = async (
    propertyId: string,
    startDate: string | null,
    endDate: string | null
  ): Promise<boolean> => {
    try {
      const property = properties.find((p) => p.id === propertyId);
      if (!property) {
        throw new Error("This property does not exist.");
      }
      
      // Create a default booking first (before blocking dates to avoid availability conflict)
      if (startDate && endDate) {
        try {
          const defaultBookingData = {
            id: "", // Will be generated by backend
            propertyId,
            checkinDate: startDate,
            checkoutDate: endDate,
            bookingType: "Offline" as const,
            bookingSource: "Owner Block",
            customerId: "",
            customer: {
              id: "",
              firstName: "Blocked",
              lastName: "Dates",
              mobileNumber: "0000000000",
              email: "blockdates@blockdates.com",
              dob: "1990-01-01", // Default DOB for blocked dates
              gender: "Male" as const,
            },
            adultCount: 1,
            childrenCount: 0,
            infantCount: 0,
            bookingRemarks: "Dates blocked by owner",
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
          
          await new BookingController().createBookingDb(defaultBookingData);
        } catch (bookingErr) {
          console.warn("Failed to create default booking for blocked dates:", bookingErr);
          // If booking creation fails, we should still try to block the dates
        }
      }
      
      // Block the dates after creating the booking
      await new PropertyController().blockDatesDb(
        propertyId,
        startDate,
        endDate
      );
      
      dateInfoActions.resetProperty(propertyId);
      popup.setSuccess("Dates blocked and default booking created.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  const unblockDates = async (
    propertyId: string,
    startDate: string | null,
    endDate: string | null
  ) => {
    try {
      const property = properties.find((p) => p.id === propertyId);
      if (!property) {
        throw new Error("This property does not exist.");
      }
      await new PropertyController().unblockDatesDb(
        propertyId,
        startDate,
        endDate
      );
      dateInfoActions.resetProperty(propertyId);
      popup.setSuccess("Dates unblocked.");
      return true;
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  // const getTaxOptions = async (propertyId: string) => {
  //   try {
  //     const property = properties.find((p) => p.id === propertyId);
  //     if (!property) {
  //       throw new Error("This property does not exist.");
  //     }
  //     const taxOptions = await new PropertyController().getTaxOptionsDb(
  //       propertyId
  //     );
  //     actions.updateOneProperty({ ...property, taxOptions });
  //     return taxOptions;
  //   } catch (err) {
  //     const errmsg = handleError(err);
  //     popup.setError(errmsg);
  //     return false;
  //   }
  // };

  // const saveTaxOptions = async (propertyId: string, data: TaxOption[]) => {
  //   try {
  //     const property = properties.find((p) => p.id === propertyId);
  //     if (!property) {
  //       throw new Error("This property does not exist.");
  //     }
  //     const taxOptions = await new PropertyController().saveTaxOptionsDb(
  //       propertyId,
  //       data
  //     );
  //     actions.updateOneProperty({ ...property, taxOptions });
  //     popup.setSuccess("Tax Options saved.");
  //     return taxOptions;
  //   } catch (err) {
  //     const errmsg = handleError(err);
  //     popup.setError(errmsg);
  //     return false;
  //   }
  // };

  // const getTaxPercentage = async (
  //   propertyId: string,
  //   taxableAmount: number
  // ): Promise<number | null> => {
  //   const property = properties.find((p) => p.id === propertyId);
  //   if (!property) {
  //     return null;
  //   }

  //   let taxOptions = property.taxOptions;
  //   if (!taxOptions) {
  //     const res = await new PropertyController().getTaxOptionsDb(propertyId);
  //     actions.updateOneProperty({ ...property, taxOptions });
  //     taxOptions = res;
  //   }

  //   let res = -1;
  //   taxOptions.sort((a: { tax: number }, b: { tax: number }) => {
  //     if (a.tax < b.tax) return -1;
  //     if (a.tax > b.tax) return 1;
  //     return 0;
  //   });
  //   let min = taxOptions.length > 0 ? taxOptions[0] : null;

  //   taxOptions.forEach((t) => {
  //     if (taxableAmount > t.minBookingAmount && t.tax > 0) {
  //       res = Math.max(res, t.tax);
  //     }
  //   });
  //   if (res > 0) return res;
  //   if (min && min.tax > 0) return min.tax;
  //   return null;
  // };

  // const getPropertyFees = async (propertyId: string) => {
  //   try {
  //     const property = properties.find((p) => p.id === propertyId);
  //     if (!property) {
  //       throw new Error("This property does not exist.");
  //     }
  //     const fees = await new PropertyController().getPropertyFeesDb(propertyId);
  //     actions.updateOneProperty({ ...property, fees });
  //     return fees;
  //   } catch (err) {
  //     const errmsg = handleError(err);
  //     popup.setError(errmsg);
  //     return false;
  //   }
  // };

  // const savePropertyFees = async (
  //   propertyId: string,
  //   feesData: CustomFeesData[]
  // ) => {
  //   try {
  //     const property = properties.find((p) => p.id === propertyId);
  //     if (!property) {
  //       throw new Error("This property does not exist.");
  //     }
  //     const fees = await new PropertyController().savePropertyFeesDb(
  //       propertyId,
  //       feesData
  //     );
  //     actions.updateOneProperty({ ...property, fees });
  //     popup.setSuccess("Property Fees saved.");
  //     return fees;
  //   } catch (err) {
  //     const errmsg = handleError(err);
  //     popup.setError(errmsg);
  //     return false;
  //   }
  // };

  const actions = usePropertyStore((state) => state.actions);
  const dateInfoActions = useDateInfo();

  // SIMPLE_AUTH_APP_BEGIN
  // Comment out automatic initialization - only initialize after authentication
  // useEffect(() => {
  //   reset();
  // }, []);
  // SIMPLE_AUTH_APP_END

  return {
    properties,
    allProperties,
    // ownedProperties,
    // caretookProperties,
    // managedProperties,
    propertyTypes,
    createNewProperty,
    getProperty,
    updatePropertyDetail,
    // updatePropertyDefaultPricing,
    addCustomPricing,
    blockDates,
    unblockDates,
    reset,
    // getTaxOptions,
    // saveTaxOptions,
    // getTaxPercentage,
    // getPropertyFees,
    // savePropertyFees,
    getDateStatus,
    getOwners,
    addOwner,
    getManagers,
    addManager,
    getCaretakers,
    addCaretaker,
    removeOwner,
    removeManager,
    removeCaretaker,
    // Discount Plan Functions
    getDiscountPlans,
    createDiscountPlan,
    updateDiscountPlan,
    deleteDiscountPlan,
    addDiscountPlanValue,
    updateDiscountPlanValue,
    deleteDiscountPlanValue,
    getPropertyCoupons,
    createCoupon,
    updateCoupon,
    deleteCoupon,
    addPropertyCoupon,
    updatePropertyCoupon,
    removePropertyCoupon,
    getAllCoupons,
    calculateCouponDiscount,
    getUserCoupons
  };
};

export const useBankDetails = () => {
  const bankDetails = usePropertyStore((state) => state.bankDetails);
  const actions = usePropertyStore((state) => state.actions);
  const popup = usePopup();

  async function saveBankDetails(data: BankDetail[]) {
    try {
      const res = await new PropertyController().saveBankDetailsDb(data);
      actions.loadBankDetails(res);
      popup.setSuccess("Details saved.");
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  }

  const reset = async (hardReset?: boolean) => {
    if (!hardReset && bankDetails.length) {
      return;
    }
    actions.loadBankDetails([]);
    try {
      if (getAuth().currentUser) {
        const res = await new PropertyController().getBankDetailsDb();
        actions.loadBankDetails(res);
      }
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
      return false;
    }
  };

  // SIMPLE_AUTH_APP_BEGIN
  // Comment out automatic initialization - only initialize after authentication
  // useEffect(() => {
  //   reset();
  // }, []);
  // SIMPLE_AUTH_APP_END

  return {
    bankDetails,
    saveBankDetails,
    reset,
  };
};
