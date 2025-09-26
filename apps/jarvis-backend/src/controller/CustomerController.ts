// BUILD ERROR
import type { ServerSideController, CustomerData } from "../../types.ts";
import { customerFields } from "../db/fields.ts";
import { db } from "../db/index.ts";
import { customers } from "../db/schema.ts";
import { CustomerService } from "@repo/services/customer-service";

export class CustomerController implements ServerSideController {
  userId: string;

  constructor(userId: string) {
    this.userId = userId;
  }

  async createCustomerDb(data: Omit<CustomerData, "id">) {
    return CustomerService.createCustomer(data, this.userId);
  }
}
