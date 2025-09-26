import type { _PropertyData, BankDetail, PropertyData } from "../index.ts";
import type { PropertyApiResponseBody } from "./property.api.ts";

export interface ServerSideController {
  userId: string;
}

export interface PropertyControllerDbInterface {
  getPropertiesDb(): Promise<PropertyApiResponseBody["getPropertiesDb"]>;
  getPropertyTypesDb(): Promise<PropertyApiResponseBody["getPropertyTypes"]>;

  getOnePropertyDb(
    id: string
  ): Promise<PropertyApiResponseBody["getOnePropertyDb"]>;

  createPropertyDb(
    data: Omit<_PropertyData, "id">
  ): Promise<PropertyApiResponseBody["createPropertyDb"]>;

  editPropertyDetailDb(
    id: string,
    data: Partial<PropertyData>
  ): Promise<PropertyApiResponseBody["editPropertyDetailDb"]>;

  getCustomPricingDb(
    propertyId: string,
    month: number,
    year: number
  ): Promise<PropertyApiResponseBody["getCustomPricingDb"]>;

  addCustomPricingDb(
    propertyId: string,
    _startDate: string | null,
    _endDate: string | null,
    price: number,
    createdAt: Date
  ): Promise<PropertyApiResponseBody["addCustomPricingDb"]>;

  getBlockedDatesDb(
    propertyId: string,
    month: number,
    year: number
  ): Promise<PropertyApiResponseBody["getBlockedDatesDb"]>;

  blockDatesDb(
    propertyId: string,
    _startDate: string | null,
    _endDate: string | null
  ): Promise<PropertyApiResponseBody["blockDatesDb"]>;

  unblockDatesDb(
    propertyId: string,
    _startDate: string | null,
    _endDate: string | null
  ): Promise<PropertyApiResponseBody["unblockDatesDb"]>;

  getDateStatusDb(
    propertyId: string,
    year: number,
    month: number
  ): Promise<PropertyApiResponseBody["getDateStatusDb"]>;

  getBankDetailsDb(
    propertyId: string
  ): Promise<PropertyApiResponseBody["getBankDetailsDb"]>;

  saveBankDetailsDb(
    data: BankDetail[]
  ): Promise<PropertyApiResponseBody["saveBankDetailsDb"]>;

  getPropertyOwners(
    propertyId: string
  ): Promise<PropertyApiResponseBody["getPropertyOwners"]>;

  addPropertyOwner(
    propertyId: string,
    ownerId: string
  ): Promise<PropertyApiResponseBody["addPropertyOwner"]>;

  removePropertyOwner(
    propertyId: string,
    ownerId: string
  ): Promise<PropertyApiResponseBody["addPropertyOwner"]>;

  getPropertyManagers(
    propertyId: string
  ): Promise<PropertyApiResponseBody["getPropertyManagers"]>;

  addPropertyManager(
    propertyId: string,
    managerId: string
  ): Promise<PropertyApiResponseBody["addPropertyManager"]>;

  removePropertyManager(
    propertyId: string,
    managerId: string
  ): Promise<PropertyApiResponseBody["addPropertyManager"]>;

  getPropertyCaretakers(
    propertyId: string
  ): Promise<PropertyApiResponseBody["getPropertyCaretakers"]>;

  addPropertyCaretaker(
    propertyId: string,
    caretakerId: string
  ): Promise<PropertyApiResponseBody["addPropertyCaretaker"]>;

  removePropertyCaretaker(
    propertyId: string,
    caretakerId: string
  ): Promise<PropertyApiResponseBody["addPropertyCaretaker"]>;
}
