import type { UserData } from "../index.ts";
import type { UserApiRequestBody, UserApiResponseBody } from "./user.api.ts";

export interface UserControllerInterface {
  getUser(): Promise<UserApiResponseBody["getUser"]>;
  searchUserExceptMe(
    email: string
  ): Promise<UserApiResponseBody["searchUserExceptMe"]>;
  updateProfile(
    data: Partial<UserData>
  ): Promise<UserApiResponseBody["updateProfile"]>;
}
