import {
  UserApiRequestBody,
  UserApiResponseBody,
  UserControllerInterface,
  UserData,
} from "@/types";
import { api } from "./api";

export class UserController implements UserControllerInterface {
  async getUser() {
    const res = await api.post<UserApiResponseBody["getUser"]>(
      "/getUser",
      {} as UserApiRequestBody["getUser"]
    );

    return res.data;
  }

  async searchUserExceptMe(
    query: string
  ): Promise<UserApiResponseBody["searchUserExceptMe"]> {
    const data: UserApiRequestBody["searchUserExceptMe"] = { query };

    const res = await api.post<UserApiResponseBody["searchUserExceptMe"]>(
      "/searchUserExceptMe",
      data
    );

    return res.data;
  }

  async updateProfile(
    _data: Partial<UserData>
  ): Promise<UserApiResponseBody["updateProfile"]> {
    const data: UserApiRequestBody["updateProfile"] = _data;

    const res = await api.post<UserApiResponseBody["updateProfile"]>(
      "/updateProfile",
      data
    );

    return res.data;
  }
}
