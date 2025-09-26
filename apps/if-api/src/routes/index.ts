import { Hono } from "hono";

import admins from "./admins.ts";
import managers from "./managers.ts";
import owners from "./owners.ts";
import caretakers from "./caretakers.ts";
import users from "./users.ts";
import userLegacy from "./user-legacy.ts";
import amenities from "./amenities.ts";
import safetyHygiene from "./safety-hygiene.ts";
import areas from "./areas.ts";
import cities from "./cities.ts";
import states from "./states.ts";
import properties from "./properties.ts";
import tags from "./tags.ts";
import settings from "./settings.ts";
import discountPlans from "./discount-plans.ts";
import cancellationPlans from "./cancellation-plans.ts";
import extraPlans from "./extra-plans.ts";
import contactRequests from "./contact-requests.ts";
import enquiries from "./enquiries.ts";
import listingUsers from "./listing-users.ts";
import carousel from "./carousel.ts";
import cms from "./cms.ts";
import reviews from "./reviews.ts";
import collections from "./collections.ts";
import ratePlans from "./rate-plans.ts";
import coupons from "./coupons.ts";
import bookings from "./bookings.ts";
import metadata from "./metadata.ts";
import faqs from "./faqs.ts";

const server = new Hono();

const routes = server
  .route("/admins", admins)
  .route("/managers", managers)
  .route("/owners", owners)
  .route("/caretakers", caretakers)
  // .route("/users", users)
  .route("/users", userLegacy)
  .route("/amenities", amenities)
  .route("/safety-hygiene", safetyHygiene)
  .route("/areas", areas)
  .route("/cities", cities)
  .route("/states", states)
  .route("/properties", properties)
  .route("/tags", tags)
  .route("/settings", settings)
  .route("/discounts-plans", discountPlans)
  .route("cancellation-plans", cancellationPlans)
  .route("/extra-plans", extraPlans)
  .route("/contact-request", contactRequests)
  .route("/enquiry", enquiries) // new
  .route("/listing-users", listingUsers) // new
  .route("/carousel", carousel)
  .route("/cms", cms)
  .route("/reviews", reviews)
  .route("/collections", collections)
  .route("/rate-plans", ratePlans)
  .route("/coupons", coupons)
  .route("/booking", bookings)
  .route("/metadata", metadata)
  .route("/faqs", faqs);
export default routes;
export type AppType = typeof routes;
