import { DateTime } from "luxon";
import { api } from "./api";
import {
  CustomFeesData,
  BankDetail,
  DefaultPricing,
  TaxOption,
  PropertyControllerDbInterface,
  PropertyApiResponseBody,
  PropertyApiRequestBody,
  Property,
  _PropertyData,
} from "@/types";

export class PropertyController implements PropertyControllerDbInterface {
  async getPropertiesDb() {
    const data: PropertyApiRequestBody["getPropertiesDb"] = {};

    const res = await api.post<PropertyApiResponseBody["getPropertiesDb"]>(
      "/getPropertiesDb",
      data
    );
    return res.data;
  }

  async getPropertyTypesDb() {
    const data: PropertyApiRequestBody["getPropertyTypes"] = {};

    const res = await api.post<PropertyApiResponseBody["getPropertyTypes"]>(
      "/getPropertyTypesDb",
      data
    );
    return res.data;
  }

  async getOnePropertyDb(id: string) {
    const data: PropertyApiRequestBody["getOnePropertyDb"] = { id };

    const res = await api.post<PropertyApiResponseBody["getOnePropertyDb"]>(
      "/getOnePropertyDb",
      data
    );
    return res.data;
  }

  async createPropertyDb(_data: Omit<_PropertyData, "id">) {
    const data: PropertyApiRequestBody["createPropertyDb"] = _data;

    const res = await api.post<PropertyApiResponseBody["createPropertyDb"]>(
      "/createPropertyDb",
      data
    );
    return res.data;
  }

  async editPropertyDetailDb(id: string, _data: Partial<_PropertyData>) {
    const data: PropertyApiRequestBody["editPropertyDetailDb"] = {
      id,
      data: _data,
    };

    const res = await api.post<PropertyApiResponseBody["editPropertyDetailDb"]>(
      "/editPropertyDetailDb",
      data
    );
    return res.data;
  }

  // async updatePropertyDefaultPricingDb(id: string, data: DefaultPricing) {
  //   if (
  //     data.daywisePrice &&
  //     !(
  //       data.mondayPrice &&
  //       data.tuesdayPrice &&
  //       data.wednesdayPrice &&
  //       data.thursdayPrice &&
  //       data.fridayPrice &&
  //       data.saturdayPrice &&
  //       data.sundayPrice
  //     )
  //   ) {
  //     throw new Error("Please enter valid price.");
  //   } else if (
  //     !data.daywisePrice &&
  //     !(data.weekdayPrice && data.weekendPrice)
  //   ) {
  //     throw new Error("Please enter valid price.");
  //   }

  //   const res = await api.post<
  //     PropertyApiResponseBody["updatePropertyDefaultPricingDb"]
  //   >("/updatePropertyDefaultPricingDb", {
  //     id,
  //     data,
  //   } as PropertyApiRequestBody["updatePropertyDefaultPricingDb"]);

  //   return res.data;
  // }

  async getCustomPricingDb(propertyId: string, month: number, year: number) {
    if (month < 1 || month > 12) {
      throw new Error("Invalid Month.");
    }

    const data: PropertyApiRequestBody["getCustomPricingDb"] = {
      propertyId,
      month,
      year,
    };

    const res = await api.post<PropertyApiResponseBody["getCustomPricingDb"]>(
      "/getCustomPricingDb",
      data
    );
    return res.data;
  }

  async addCustomPricingDb(
    propertyId: string,
    _startDate: string | null,
    _endDate: string | null,
    price: number
  ) {
    const startDate = _startDate ? DateTime.fromSQL(_startDate) : null;
    const endDate = _endDate ? DateTime.fromSQL(_endDate) : null;

    const data: PropertyApiRequestBody["addCustomPricingDb"] = {
      propertyId,
      startDate: startDate?.isValid ? startDate.toSQLDate() : null,
      endDate: endDate?.isValid ? endDate.toSQLDate() : null,
      price,
    };

    await api.post<PropertyApiResponseBody["addCustomPricingDb"]>(
      "/addCustomPricingDb",
      data
    );
  }

  // async getPropertyFeesDb(propertyId: string) {
  //   const data: PropertyApiRequestBody["getPropertyFeesDb"] = { propertyId };

  //   const res = await api.post<PropertyApiResponseBody["getPropertyFeesDb"]>(
  //     "/getPropertyFeesDb",
  //     data
  //   );
  //   return res.data;
  // }

  // async savePropertyFeesDb(propertyId: string, data: CustomFeesData[]) {
  //   const requestData: PropertyApiRequestBody["savePropertyFeesDb"] = {
  //     propertyId,
  //     data,
  //   };

  //   const res = await api.post<PropertyApiResponseBody["savePropertyFeesDb"]>(
  //     "/savePropertyFeesDb",
  //     requestData
  //   );
  //   return res.data;
  // }

  // async getTaxOptionsDb(propertyId: string) {
  //   const data: PropertyApiRequestBody["getTaxOptionsDb"] = { propertyId };

  //   const res = await api.post<PropertyApiResponseBody["getTaxOptionsDb"]>(
  //     "/getTaxOptionsDb",
  //     data
  //   );
  //   return res.data;
  // }

  // async saveTaxOptionsDb(propertyId: string, data: TaxOption[]) {
  //   // Input Check
  //   if (data.length === 0)
  //     throw new Error("Please enter at least 1 tax bracket.");
  //   if (!propertyId) throw new Error("This property does not exist.");
  //   data.forEach((d) => {
  //     if (Number.isNaN(d.tax) || d.tax <= 0)
  //       throw new Error("Invalid value for tax.");
  //     if (d.minBookingAmount >= d.maxBookingAmount)
  //       throw new Error("Invalid booking amount range.");
  //   });
  //   const requestData: PropertyApiRequestBody["saveTaxOptionsDb"] = {
  //     propertyId,
  //     data,
  //   };

  //   const res = await api.post<PropertyApiResponseBody["saveTaxOptionsDb"]>(
  //     "/saveTaxOptionsDb",
  //     requestData
  //   );
  //   return res.data;
  // }

  async getBankDetailsDb() {
    const data: PropertyApiRequestBody["getBankDetailsDb"] = {};

    const res = await api.post<PropertyApiResponseBody["getBankDetailsDb"]>(
      "/getBankDetailsDb",
      data
    );
    return res.data;
  }

  async saveBankDetailsDb(data: BankDetail[]) {
    data.forEach((b) => {
      if (!b.bankAccountHolderName)
        throw new Error("Invalid Account holder name.");
      if (!b.bankAccountNumber) throw new Error("Invalid Account number.");
      if (!b.bankName) throw new Error("Invalid Bank name.");
      if (!b.bankIfsc) throw new Error("Invalid IFSC code.");
      // if (!b.bankNickname) throw new Error("Invalid nickname.");
    });

    const requestData: PropertyApiRequestBody["saveBankDetailsDb"] = { data };

    const res = await api.post<PropertyApiResponseBody["saveBankDetailsDb"]>(
      "/saveBankDetailsDb",
      requestData
    );
    return res.data;
  }

  async getBlockedDatesDb(propertyId: string, month: number, year: number) {
    const date = DateTime.fromObject({ month, year });
    if (!date.isValid) throw new Error("Invalid date.");

    const data: PropertyApiRequestBody["getBlockedDatesDb"] = {
      propertyId,
      month,
      year,
    };

    const res = await api.post<PropertyApiResponseBody["getBlockedDatesDb"]>(
      "/getBlockedDatesDb",
      data
    );
    return res.data;
  }

  async blockDatesDb(
    propertyId: string,
    _startDate: string | null,
    _endDate: string | null
  ) {
    const startDate = _startDate && DateTime.fromSQL(_startDate);
    const endDate = _endDate ? DateTime.fromSQL(_endDate) : startDate;

    // Input Check
    if (!startDate || !startDate.isValid)
      throw new Error("Invalid start date.");
    if (!endDate) throw new Error("Invalid end date.");
    if (!startDate.isValid || !endDate.isValid)
      throw new Error("Invalid dates.");

    const data: PropertyApiRequestBody["blockDatesDb"] = {
      propertyId,
      startDate: startDate.toSQLDate(),
      endDate: endDate.toSQLDate(),
    };

    // console.log(
    //   _startDate,
    //   _startDate.toISOString(),
    //   startDate.toLocaleString()
    // );

    await api.post<PropertyApiResponseBody["blockDatesDb"]>(
      "/blockDatesDb",
      data
    );
  }

  async unblockDatesDb(
    propertyId: string,
    _startDate: string | null,
    _endDate: string | null
  ) {
    const startDate = _startDate && DateTime.fromSQL(_startDate);
    const endDate = _endDate ? DateTime.fromSQL(_endDate) : startDate;

    // Input Check
    if (!startDate) throw new Error("Invalid start date.");
    if (!endDate) throw new Error("Invalid end date.");
    if (!startDate.isValid || !endDate.isValid)
      throw new Error("Invalid dates.");
    let days = endDate.diff(startDate, "days").days;
    if (days < 0) throw new Error("Invalid date range.");

    const data: PropertyApiRequestBody["unblockDatesDb"] = {
      propertyId,
      startDate: startDate.toSQLDate(),
      endDate: _endDate ? endDate.toSQLDate() : null,
    };

    await api.post<PropertyApiResponseBody["unblockDatesDb"]>(
      "/unblockDatesDb",
      data
    );
  }

  async getDateStatusDb(propertyId: string, year: number, month: number) {
    const data: PropertyApiRequestBody["getDateStatusDb"] = {
      propertyId,
      year,
      month,
    };

    const res = await api.post<PropertyApiResponseBody["getDateStatusDb"]>(
      "/getDateStatusDb",
      data
    );
    return res.data;
  }

  async getPropertyOwners(propertyId: string) {
    const data: PropertyApiRequestBody["getPropertyOwners"] = {
      propertyId,
    };

    const res = await api.post<PropertyApiResponseBody["getPropertyOwners"]>(
      "/getPropertyOwners",
      data
    );
    return res.data;
  }

  async addPropertyOwner(propertyId: string, ownerPhoneNumber: string) {
    const data: PropertyApiRequestBody["addPropertyOwner"] = {
      propertyId,
      ownerPhoneNumber,
    };

    const res = await api.post<PropertyApiResponseBody["addPropertyOwner"]>(
      "/addPropertyOwner",
      data
    );
    return res.data;
  }

  async removePropertyOwner(propertyId: string, ownerId: string) {
    const data: PropertyApiRequestBody["removePropertyOwner"] = {
      propertyId,
      ownerId,
    };

    const res = await api.post<PropertyApiResponseBody["removePropertyOwner"]>(
      "/removePropertyOwner",
      data
    );
    return res.data;
  }

  async getPropertyManagers(propertyId: string) {
    const data: PropertyApiRequestBody["getPropertyManagers"] = {
      propertyId,
    };

    const res = await api.post<PropertyApiResponseBody["getPropertyManagers"]>(
      "/getPropertyManagers",
      data
    );
    return res.data;
  }

  async addPropertyManager(propertyId: string, managerPhoneNumber: string) {
    const data: PropertyApiRequestBody["addPropertyManager"] = {
      propertyId,
      managerPhoneNumber,
    };

    const res = await api.post<PropertyApiResponseBody["addPropertyManager"]>(
      "/addPropertyManager",
      data
    );
    return res.data;
  }

  async removePropertyManager(propertyId: string, managerId: string) {
    const data: PropertyApiRequestBody["removePropertyManager"] = {
      propertyId,
      managerId,
    };

    const res = await api.post<
      PropertyApiResponseBody["removePropertyManager"]
    >("/removePropertyManager", data);
    return res.data;
  }

  async getPropertyCaretakers(propertyId: string) {
    const data: PropertyApiRequestBody["getPropertyCaretakers"] = {
      propertyId,
    };

    const res = await api.post<
      PropertyApiResponseBody["getPropertyCaretakers"]
    >("/getPropertyCaretakers", data);
    return res.data;
  }

  async addPropertyCaretaker(propertyId: string, caretakerPhoneNumber: string) {
    const data: PropertyApiRequestBody["addPropertyCaretaker"] = {
      propertyId,
      caretakerPhoneNumber,
    };

    const res = await api.post<PropertyApiResponseBody["addPropertyCaretaker"]>(
      "/addPropertyCaretaker",
      data
    );
    return res.data;
  }

  async removePropertyCaretaker(propertyId: string, caretakerId: string) {
    const data: PropertyApiRequestBody["removePropertyCaretaker"] = {
      propertyId,
      caretakerId,
    };

    const res = await api.post<
      PropertyApiResponseBody["removePropertyCaretaker"]
    >("/removePropertyCaretaker", data);
    return res.data;
  }
}
