import type { BankDetail, PropertyData, UserData } from "../index.ts";
import type {
  BankDetailWithTimestamps,
  Owner,
  PropertyWithTimestamps,
} from "../properties/index.ts";

export interface UserApiRequestBody {
  getUser: {};
  searchUserExceptMe: { query: string };
  updateProfile: Partial<UserData>;
}

export interface UserApiResponseBody {
  getUser: {
    user: UserData;
    properties: PropertyData[];
    bankDetails: BankDetail[];
  };
  searchUserExceptMe: UserData[];
  updateProfile: UserData;
}
