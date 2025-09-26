// BUILD ERROR
import type {
  BankDetail,
  PropertyData,
  ServerSideController,
  UserApiResponseBody,
  UserControllerInterface,
  UserData,
} from "../../types.ts";
import { _bankFields, userFields } from "../db/fields.ts";
import firebaseAdmin from "firebase-admin";
import { PropertyController } from "./PropertyController.ts";
import { users } from "../db/schema.ts";
import { and, eq, like, not, or } from "../db/drizzle-orm.ts";
import { db } from "../db/index.ts";
import { UserService } from "@repo/services/user-service";

export class UserController
  implements UserControllerInterface, ServerSideController {
  userId: string;

  constructor(userId: string) {
    this.userId = userId;
  }

  // async getUser() {

  //   const userPromise = db
  //     .select(userFields)
  //     .from(users)
  //     .where(eq(users.id, this.userId))
  //     .limit(1);

  //   const propertiesPromise = new PropertyController(
  //     this.userId
  //   ).getPropertiesDb();

  //   const bankDetailsPromise = new PropertyController(
  //     this.userId
  //   ).getBankDetailsDb();

  //   const [userData, propertyData, bankDetailData] = await Promise.all([
  //     userPromise,
  //     propertiesPromise,
  //     bankDetailsPromise,
  //   ]);

  //   if (userData.length === 0) {
  //     throw new Error("User not found.");
  //   }

  //   return {
  //     user: userData[0],
  //     properties: propertyData,
  //     bankDetails: bankDetailData,
  //   };
  // }

  async getUser(): Promise<{
    user: UserData;
    properties: PropertyData[];
    bankDetails: BankDetail[];
  }> {
    // const userPromise = db
    //   .select(userFields)
    //   .from(users)
    //   .where(eq(users.id, this.userId))
    //   .limit(1);

    //   const userData = await userPromise;


    // const propertiesPromise = new PropertyController(
    //   this.userId
    // ).getPropertiesDb();

    // const bankDetailsPromise = new PropertyController(
    //   this.userId
    // ).getBankDetailsDb();

    // const result = await Promise.all([
    //   userPromise,
    //   propertiesPromise,
    //   bankDetailsPromise,
    // ]);

    // console.log("getUser() Promise results:", result);

    // const [userData, propertyData, bankDetailData] = result;

    // if (!userData[0]) {
    //   throw new Error("User not found.");
    // }

    // return {
    //   user: userData[0] as UserData,
    //   properties: propertyData as PropertyData[] ?? [],
    //   bankDetails: bankDetailData as BankDetail[] ?? [],
    // };

    const userData = await UserService.getUser(this.userId);

    return {
      user: userData as UserData,
      properties: [],
      bankDetails: [],
    }
  }


  async getFirebaseUser(firebaseUid: string | null) {
    const auth = firebaseAdmin.auth();
    if (firebaseUid) {
      const user = await auth.getUser(firebaseUid);
      return { email: user.email || "", name: user.displayName || "" };
    }
    return null;
  }

  async searchUserExceptMe(query: string): Promise<UserData[]> {
    return UserService.searchUserExceptMe(query, this.userId);
  }

  async updateProfile(
    data: Partial<UserData>
  ): Promise<UserApiResponseBody["updateProfile"]> {
    return UserService.updateProfile(data, this.userId);
  }
}
