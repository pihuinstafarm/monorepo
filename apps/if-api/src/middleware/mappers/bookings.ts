import { createMiddleware } from "hono/factory";

const LEGACY_TO_NEW_FIELD_MAP = {
  booking_id: "bookingId",
  propertyId: "propertyId",
  userId: "customerId",
  user: "customer",
  guests: "guests",
  from_date: "checkinDate",
  to_date: "checkoutDate",
  startdate: "checkinDate",
  enddate: "checkoutDate",
  booking_days: "bookingDays",
  special_requests: "specialRequests",
  booking_remarks: "bookingRemarks",
  price_details: "priceDetails",
  booking_amount: "bookingAmount",
  source: "bookingSource",
  status: "status",
  created_at: "createdAt",
  created_by: "createdBy",
  updated_at: "updatedAt",
  updated_by: "updatedBy",

  payments: "payments",
  booking_order_id: "razorpayOrderId",
  order_pdf_file: "orderPdfFile",

  cancellation_status: "cancellationStatus",
  cancellation_source: "cancellationSource",
  cancellation_id: "cancellationId",
  amount_to_refund: "amountToRefund",
  actual_refund_amount: "actualRefundAmount",
  cancelled_at: "cancelledAt",
  cancelled_by: "cancelledBy",
  refund_at: "refundAt",
  refund_by: "refundBy",

  adult: "adultCount",
  children: "childrenCount",
  infant: "infantCount",

  rental_charge: "rentalCharge",
  extra_guest_charge: "extraGuestCharge",
  owner_discount: "ownerDiscount",
  multiple_nights_discount: "multipleNightsDiscount",
  coupon_discount: "couponDiscount",
  total_discount: "totalDiscount",
  gst_amount: "gstAmount",
  gst_percentage: "gstPercentage",
  ota_commission: "otaCommission",
  payment_gateway_charge: "paymentGatewayCharge",
  net_owner_revenue: "netOwnerRevenue",

  razorpay_order_id: "razorpayOrderId",
  razorpay_payment_id: "razorpayPaymentId",
  payment_option: "paymentOption",

  coupon_code: "couponCode",
  coupon_type: "couponType",
  coupon_value: "couponValue",
};

const NEW_TO_LEGACY_FIELD_MAP = {
  bookingId: "booking_id",
  propertyId: "propertyId",
  customerId: "userId",
  customer: "user",
  guests: "guests",
  checkinDate: "from_date",
  checkoutDate: "to_date",
  bookingDays: "booking_days",
  specialRequests: "special_requests",
  bookingRemarks: "booking_remarks",
  priceDetails: "price_details",
  bookingAmount: "booking_amount",
  bookingSource: "source",
  bookingType: "bookingType",
  status: "status",
  createdAt: "created_at",
  createdBy: "created_by",
  updatedAt: "updated_at",
  updatedBy: "updated_by",

  payments: "payments",
  razorpayOrderId: "booking_order_id",
  orderPdfFile: "order_pdf_file",

  cancellationStatus: "cancellation_status",
  cancellationSource: "cancellation_source",
  cancellationId: "cancellation_id",
  amountToRefund: "amount_to_refund",
  actualRefundAmount: "actual_refund_amount",
  cancelledAt: "cancelled_at",
  cancelledBy: "cancelled_by",
  refundAt: "refund_at",
  refundBy: "refund_by",

  adultCount: "adult",
  childrenCount: "children",
  infantCount: "infant",

  rentalCharge: "rental_charge",
  extraGuestCharge: "extra_guest_charge",
  ownerDiscount: "owner_discount",
  multipleNightsDiscount: "multiple_nights_discount",
  couponDiscount: "coupon_discount",
  totalDiscount: "total_discount",
  gstAmount: "gst_amount",
  gstPercentage: "gst_percentage",
  otaCommission: "ota_commission",
  paymentGatewayCharge: "payment_gateway_charge",
  netOwnerRevenue: "net_owner_revenue",

  razorpayPaymentId: "razorpay_payment_id",
  paymentOption: "payment_option",

  couponCode: "coupon_code",
  couponType: "coupon_type",
  couponValue: "coupon_value",

  id: "id",
  property: "property",
  isPaid: "isPaid",
};

export const mapLegacyBookingRequestToNew = (
  legacyData: any,
  legacyUser?: any
) => {
  if (!legacyData) return legacyData;

  const mapped: any = {};
  Object.keys(legacyData).forEach((key) => {
    const newKey =
      LEGACY_TO_NEW_FIELD_MAP[key as keyof typeof LEGACY_TO_NEW_FIELD_MAP] ||
      key;
    mapped[newKey] = legacyData[key] === "" ? null : legacyData[key];
  });

  // Handle guests object if present
  if (mapped.guests && typeof mapped.guests === "object") {
    mapped.adultCount = mapped.guests.adult || 0;
    mapped.childrenCount = mapped.guests.children || 0;
    mapped.infantCount = mapped.guests.infant || 0;
  }

  // Handle legacy field names for guest counts (from your request format)
  if (legacyData.adult !== undefined) {
    mapped.adultCount = parseInt(legacyData.adult) || 0;
  }
  if (legacyData.children !== undefined) {
    mapped.childrenCount = parseInt(legacyData.children) || 0;
  }
  if (legacyData.infant !== undefined) {
    mapped.infantCount = parseInt(legacyData.infant) || 0;
  }

  // Handle legacy date field names (from your request format)
  if (legacyData.startdate) {
    mapped.checkinDate = new Date(legacyData.startdate).toISOString();
  }
  if (legacyData.enddate) {
    mapped.checkoutDate = new Date(legacyData.enddate).toISOString();
  }

  // Set customerId from legacyUser context if available
  if (legacyUser && legacyUser.uid) {
    mapped.customerId = legacyUser.uid;
  }

  // Set default values for required fields
  if (!mapped.bookingType) {
    mapped.bookingType = "Online";
  }
  if (mapped.adultCount === undefined) {
    mapped.adultCount = 0;
  }
  if (mapped.childrenCount === undefined) {
    mapped.childrenCount = 0;
  }
  if (mapped.infantCount === undefined) {
    mapped.infantCount = 0;
  }
  if (!mapped.checkinDate && legacyData.startdate) {
    mapped.checkinDate = new Date(legacyData.startdate);
  }
  if (!mapped.checkoutDate && legacyData.enddate) {
    mapped.checkoutDate = new Date(legacyData.enddate);
  }

  // Handle coupon item if present
  if (legacyData.couponItem && typeof legacyData.couponItem === "object") {
    mapped.couponCode = legacyData.couponItem.coupon_code;
    mapped.couponType = legacyData.couponItem.coupon_type;
    mapped.couponValue = legacyData.couponItem.value;
  }

  // Ensure numeric values are properly converted
  if (mapped.adultCount !== undefined) {
    mapped.adultCount = parseInt(mapped.adultCount) || 0;
  }
  if (mapped.childrenCount !== undefined) {
    mapped.childrenCount = parseInt(mapped.childrenCount) || 0;
  }
  if (mapped.infantCount !== undefined) {
    mapped.infantCount = parseInt(mapped.infantCount) || 0;
  }
  return mapped;
};

export const mapNewBookingResponseToLegacy = (newData: any) => {
  if (!newData) return newData;

  // Handle the create order response format
  if (newData.order && newData.newBooking) {
    return {
      success: true,
      order: newData.order,
      newBooking: mapSingleBookingToLegacy(newData.newBooking),
    };
  }

  if (Array.isArray(newData)) {
    return newData.map(mapSingleBookingToLegacy);
  }

  return mapSingleBookingToLegacy(newData);
};

const mapSingleBookingToLegacy = (booking: any) => {
  if (!booking) return booking;

  const mapped: any = {};

  Object.keys(booking).forEach((key) => {
    const legacyKey =
      NEW_TO_LEGACY_FIELD_MAP[key as keyof typeof NEW_TO_LEGACY_FIELD_MAP] ||
      key;

    if (
      key === "createdAt" ||
      key === "updatedAt" ||
      key === "cancelledAt" ||
      key === "refundAt"
    ) {
      const dateValue = booking[key];
      if (dateValue) {
        mapped[legacyKey] = dateValue.split(".")[0].replace("T", " ");
      }
    } else if (key === "checkinDate" || key === "checkoutDate") {
      const dateValue = booking[key];
      if (dateValue) {
        mapped[legacyKey] = dateValue.split("T")[0]; // YYYY-MM-DD format
      }
    } else if (key === "guests") {
      mapped.guests = {
        adult: booking.adultCount || 0,
        children: booking.childrenCount || 0,
        infant: booking.infantCount || 0,
      };
    } else if (key === "customer" && booking[key]) {
      mapped.user = {
        name: `${booking[key].firstName || ""} ${booking[key].lastName || ""}`.trim(),
        email: booking[key].email || "",
        phone: booking[key].mobileNumber || "",
        id: booking[key].id,
      };
    } else if (key === "property" && booking[key]) {
      mapped.property = {
        id: booking[key].id,
        property_code_name:
          booking[key].propertyCodeName || booking[key].propertyName,
        address_details: booking[key].addressDetails || {},
        caretaker: booking[key].caretaker || {},
        owner: booking[key].owner || {},
        manager: booking[key].manager || {},
        plans: booking[key].plans || {},
        price_detail: booking[key].priceDetail || {},
        cover_1: booking[key].cover1 || {},
        gallery: booking[key].gallery || [],
      };
    } else if (key === "payments" && Array.isArray(booking[key])) {
      mapped.payments = booking[key].map((payment: any) => ({
        status: payment.status,
        amount: payment.amount,
        razorpay_id: payment.razorpayId || payment.id,
        payment_option: payment.paymentMode || "",
        created_at: payment.paymentDate,
        type: payment.transactionType?.toLowerCase() || "credit",
        transaction: payment.transaction || {},
      }));
    } else {
      mapped[legacyKey] = booking[key];
    }
  });

  if (!mapped.booking_id && booking.id) {
    mapped.booking_id = booking.id;
  }

  if (!mapped.booking_days && booking.checkinDate && booking.checkoutDate) {
    const checkin = new Date(booking.checkinDate);
    const checkout = new Date(booking.checkoutDate);
    mapped.booking_days = Math.ceil(
      (checkout.getTime() - checkin.getTime()) / (1000 * 60 * 60 * 24)
    );
  }

  return mapped;
};

export const mapLegacyCalculationRequestToNew = (legacyData: any) => {
  if (!legacyData) return legacyData;

  const mapped: any = {};

  Object.keys(legacyData).forEach((key) => {
    const newKey =
      LEGACY_TO_NEW_FIELD_MAP[key as keyof typeof LEGACY_TO_NEW_FIELD_MAP] ||
      key;
    mapped[newKey] = legacyData[key] === "" ? null : legacyData[key];
  });

  if (mapped.startdate) {
    mapped.checkinDate = new Date(mapped.startdate);
    delete mapped.startdate;
  }
  if (mapped.enddate) {
    mapped.checkoutDate = new Date(mapped.enddate);
    delete mapped.enddate;
  }

  if (mapped.guests && typeof mapped.guests === "object") {
    mapped.adultCount = mapped.guests.adult || 0;
    mapped.childrenCount = mapped.guests.children || 0;
    mapped.infantCount = mapped.guests.infant || 0;
  }

  return mapped;
};

export const mapNewCalculationResponseToLegacy = (newData: any) => {
  if (!newData) return newData;

  const mapped: any = {};

  if (newData.calculation) {
    mapped.rentalCharge = newData.calculation.rentalCharge;
    mapped.extraGuestCharge = newData.calculation.extraGuestCharge;
    mapped.ownerDiscount = newData.calculation.ownerDiscount;
    mapped.multipleNightsDiscount = newData.calculation.multipleNightsDiscount;
    mapped.couponDiscount = newData.calculation.couponDiscount;
    mapped.totalDiscount = newData.calculation.totalDiscount;
    mapped.gstAmount = newData.calculation.gstAmount;
    mapped.gstPercentage = newData.calculation.gstPercentage;
    mapped.otaCommission = newData.calculation.otaCommission;
    mapped.paymentGatewayCharge = newData.calculation.paymentGatewayCharge;
    mapped.netOwnerRevenue = newData.calculation.netOwnerRevenue;
    mapped.bookingDays = newData.calculation.bookingDays;
    mapped.finalAmount = newData.calculation.finalAmount;
  }

  if (newData.refundPlans) {
    mapped.refundPlans = newData.refundPlans.map((plan: any) => ({
      refund: plan.refund,
      pdfheading: plan.pdfheading,
      heading: plan.heading,
      value: plan.value,
    }));
  }

  mapped.available = newData.available || false;

  return mapped;
};

export const mapLegacyPaymentUpdateRequestToNew = (legacyData: any) => {
  if (!legacyData) return legacyData;

  const mapped: any = {};

  Object.keys(legacyData).forEach((key) => {
    const newKey =
      LEGACY_TO_NEW_FIELD_MAP[key as keyof typeof LEGACY_TO_NEW_FIELD_MAP] ||
      key;
    mapped[newKey] = legacyData[key] === "" ? null : legacyData[key];
  });

  return mapped;
};

export const mapLegacyRefundRequestToNew = (legacyData: any) => {
  if (!legacyData) return legacyData;

  const mapped: any = {};

  Object.keys(legacyData).forEach((key) => {
    const newKey =
      LEGACY_TO_NEW_FIELD_MAP[key as keyof typeof LEGACY_TO_NEW_FIELD_MAP] ||
      key;
    mapped[newKey] = legacyData[key] === "" ? null : legacyData[key];
  });

  return mapped;
};

export const mapNewRefundResponseToLegacy = (newData: any) => {
  if (!newData) return newData;

  const mapped: any = {};

  if (newData.cancellation) {
    mapped.cancellation = {
      id: newData.cancellation.id,
      bookingId: newData.cancellation.bookingId,
      refundAmount: newData.cancellation.refundAmount,
      refundStatus: newData.cancellation.refundStatus,
      cancellationType: newData.cancellation.cancellationType,
      created_at: newData.cancellation.createdAt,
    };
  }

  mapped.refundAmount = newData.refundAmount || 0;
  mapped.success = newData.success || false;

  return mapped;
};

export const mapLegacyBookingRequest = createMiddleware(async (c, next) => {
  const body = await c.req.json();
  const legacyUser = c.get("legacyUser");
  const mappedBody = mapLegacyBookingRequestToNew(body, legacyUser);
  c.req.bodyCache.json = mappedBody;

  await next();
});

export const mapNewBookingResponse = createMiddleware(async (c, next) => {
  await next();
  const response = await c.res.json();
  const mappedResponse = mapNewBookingResponseToLegacy(response);
  const headers = new Headers();
  c.res.headers.forEach((value, key) => {
    headers.set(key, value);
  });
  headers.set("Content-Type", "application/json");
  c.res = undefined;
  c.res = new Response(
    mappedResponse.data
      ? JSON.stringify(mappedResponse.data)
      : JSON.stringify(mappedResponse),
    {
      status: 200,
      headers: headers,
    }
  );
});

export const mapLegacyCalculationRequest = createMiddleware(async (c, next) => {
  const body = await c.req.json();
  const mappedBody = mapLegacyCalculationRequestToNew(body);
  c.req.bodyCache.json = mappedBody;
  await next();
});

export const mapNewCalculationResponse = createMiddleware(async (c, next) => {
  await next();
  const response = await c.res.json();
  const mappedResponse = mapNewCalculationResponseToLegacy(response);
  const headers = new Headers();
  console.log(mappedResponse, "RESPONSE");
  c.res.headers.forEach((value, key) => {
    headers.set(key, value);
  });
  headers.set("Content-Type", "application/json");
  c.res = undefined;
  c.res = new Response(JSON.stringify(mappedResponse), {
    status: 200,
    headers: headers,
  });
});

export const mapLegacyPaymentUpdateRequest = createMiddleware(
  async (c, next) => {
    const body = await c.req.json();
    const mappedBody = mapLegacyPaymentUpdateRequestToNew(body);
    c.req.bodyCache.json = mappedBody;
    await next();
  }
);

export const mapLegacyRefundRequest = createMiddleware(async (c, next) => {
  const body = await c.req.json();
  const mappedBody = mapLegacyRefundRequestToNew(body);
  c.req.bodyCache.json = mappedBody;
  await next();
});

export const mapNewRefundResponse = createMiddleware(async (c, next) => {
  await next();
  const response = await c.res.json();
  const mappedResponse = mapNewRefundResponseToLegacy(response);
  const headers = new Headers();
  c.res.headers.forEach((value, key) => {
    headers.set(key, value);
  });
  headers.set("Content-Type", "application/json");
  c.res = undefined;
  c.res = new Response(JSON.stringify(mappedResponse), {
    status: 200,
    headers: headers,
  });
});

export default {
  mapLegacyBookingRequestToNew,
  mapNewBookingResponseToLegacy,
  mapLegacyCalculationRequestToNew,
  mapNewCalculationResponseToLegacy,
  mapLegacyPaymentUpdateRequestToNew,
  mapLegacyRefundRequestToNew,
  mapNewRefundResponseToLegacy,
  mapLegacyBookingRequest,
  mapNewBookingResponse,
  mapLegacyCalculationRequest,
  mapNewCalculationResponse,
  mapLegacyPaymentUpdateRequest,
  mapLegacyRefundRequest,
  mapNewRefundResponse,
};
