import type {
  BlockedDate,
  PropertyData,
  SpecialDateData,
  UserData,
  BankDetail,
  DateInfo,
  _PropertyData,
  PropertyTypeData,
  PropertyDataWithRole,
} from "../index.ts";

export interface PropertyApiRequestBody {
  getPropertiesDb: {};
  getPropertyTypes: {};
  getOnePropertyDb: {
    id: string;
  };
  createPropertyDb: Omit<_PropertyData, "id">;
  editPropertyDetailDb: {
    id: string;
    data: Partial<PropertyData>;
  };
  getCustomPricingDb: {
    propertyId: string;
    month: number;
    year: number;
  };
  addCustomPricingDb: {
    propertyId: string;
    startDate: string | null;
    endDate: string | null;
    price: number;
  };
  getBlockedDatesDb: {
    propertyId: string;
    month: number;
    year: number;
  };
  blockDatesDb: {
    propertyId: string;
    startDate: string | null;
    endDate: string | null;
  };
  unblockDatesDb: {
    propertyId: string;
    startDate: string | null;
    endDate: string | null;
  };
  getDateStatusDb: {
    propertyId: string;
    year: number;
    month: number;
  };
  getBankDetailsDb: {};
  saveBankDetailsDb: { data: BankDetail[] };
  getPropertyOwners: { propertyId: string };
  addPropertyOwner: { propertyId: string; ownerPhoneNumber: string };
  removePropertyOwner: { propertyId: string; ownerId: string };
  getPropertyManagers: { propertyId: string };
  addPropertyManager: { propertyId: string; managerPhoneNumber: string };
  removePropertyManager: { propertyId: string; managerId: string };
  getPropertyCaretakers: { propertyId: string };
  addPropertyCaretaker: { propertyId: string; caretakerPhoneNumber: string };
  removePropertyCaretaker: { propertyId: string; caretakerId: string };
}

export interface PropertyApiResponseBody {
  getPropertiesDb: PropertyDataWithRole[];
  getPropertyTypes: PropertyTypeData[];
  getOnePropertyDb: PropertyDataWithRole;
  createPropertyDb: PropertyDataWithRole;
  editPropertyDetailDb: PropertyDataWithRole;
  getCustomPricingDb: SpecialDateData[];
  addCustomPricingDb: void;
  // getPropertyFeesDb: CustomFeesDataWithTimestamps[];
  // savePropertyFeesDb: CustomFeesDataWithTimestamps[];
  // getTaxOptionsDb: TaxOptionWithTimestamps[];
  // saveTaxOptionsDb: TaxOptionWithTimestamps[];
  getBlockedDatesDb: BlockedDate[];
  blockDatesDb: void;
  unblockDatesDb: void;
  getDateStatusDb: DateInfo[];
  getBankDetailsDb: BankDetail[];
  saveBankDetailsDb: BankDetail[];
  getPropertyOwners: UserData[];
  removePropertyOwner: UserData[];
  addPropertyOwner: UserData[];
  getPropertyManagers: UserData[];
  addPropertyManager: UserData[];
  removePropertyManager: UserData[];
  getPropertyCaretakers: UserData[];
  addPropertyCaretaker: UserData[];
  removePropertyCaretaker: UserData[];
}
