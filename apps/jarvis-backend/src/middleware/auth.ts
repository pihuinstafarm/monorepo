import type { Request, Response, NextFunction } from "express";
// BUILD ERROR
import { HttpException } from "./errorHandler.ts";
import { db } from "../db/index.ts";
import { v4 as uuid } from "uuid";
import { users } from "../db/schema.ts";
import { verifyJwt } from "../otpless/index.ts";
import { sql } from "../db/drizzle-orm.ts"; // add if not already

export interface RequestWithUid extends Request {
  uid: string;
}

// async function createUserIfNotExists(mobileNumber: string) {
//   return await db
//     .insert(users)
//     .values({
//       firstName: null,
//       lastName: null,
//       email: null,
//       mobileNumber,
//     })
//     .onConflictDoUpdate({
//       target: users.mobileNumber,
//       set: { mobileNumber },
//     })
//     .returning({ id: users.id })
//     .catch((err) => {
//       console.log("AUTH CREATE USER ERROR", err);
//       throw err;
//     });
// }


async function createUserIfNotExists(mobileNumber: string) {
  const someDummyUuid = "00000000-0000-0000-0000-000000000000";
  try {
    return await db
      .insert(users)
      .values({
        firstName: 'Piyush',
        lastName: 'testing',
        mobileNumber: mobileNumber,
        whatsappNumber: mobileNumber,
        email: 'piyushkumar@instafarms.in',
        gender: 'Male', 
        alternateContact: null,
        bankAccounts: [],
        addressDetails: {},
        // favorites: [],
        createdBy: someDummyUuid,       
        updatedBy: someDummyUuid,
        adminCreatedBy: someDummyUuid,
        adminUpdatedBy: someDummyUuid,
      })
      .onConflictDoUpdate({
        target: users.mobileNumber,
        set: {
          updatedAt: sql`CURRENT_TIMESTAMP`,
          updatedBy: someDummyUuid,
          adminUpdatedBy: someDummyUuid,
        },
      })
      .returning({ id: users.id });
  } catch (err) {
    console.error("AUTH CREATE USER ERROR", err);
    throw err;
  }
}



// Define your middleware function
function authMiddleware(req: Request, res: Response, next: NextFunction) {
  // OTPLESS_BEGIN
  // let cookie = req.cookies["token"];
  // if (cookie) {
  //   verifyJwt(cookie)
  //     .then((mobileNumber) => {
  //       if (!mobileNumber) {
  //         return next(
  //           new HttpException(500, "Auth did not report a mobile number.")
  //         );
  //       }
  //       createUserIfNotExists(mobileNumber)
  //         .then((res) => {
  //           if (res.length === 0) {
  //             return next(
  //               new HttpException(
  //                 500,
  //                 "Could not create user with mobile number."
  //               )
  //             );
  //           } else {
  //             const _req = req as RequestWithUid;
  //             _req.uid = res[0]!.id;
  //             console.log("*****backend->middleware->auth->uid=",res[0]!.id);
  //             next();
  //           }
  //         })
  //         .catch((err) => {
  //           next(err);
  //         });
  //     })
  //     .catch((err) => {
  //       next(new HttpException(500, err));
  //     });
  // } else {
  //   return next(new HttpException(401, "You were logged out."));
  // }
  // OTPLESS_END

  // SIMPLE_AUTH_BEGIN
  let mobileNumberCookie = req.cookies["mobileNumber"];
  let tokenCookie = req.cookies["token"];
  console.log("AUTH MIDDLEWARE COOKIES:", { mobileNumberCookie: !!mobileNumberCookie, tokenCookie: !!tokenCookie });
  
  if (mobileNumberCookie) {
    // Simple authentication with mobile number
    createUserIfNotExists(mobileNumberCookie)
      .then((res) => {
        if (res.length === 0) {
          return next(
            new HttpException(
              500,
              "Could not create user with mobile number."
            )
          );
        } else {
          const _req = req as RequestWithUid;
          _req.uid = res[0]!.id;
          console.log("*****backend->middleware->auth->uid=",res[0]!.id);
          next();
        }
      })
      .catch((err) => {
        next(err);
      });
  } else if (tokenCookie) {
    // Fallback to OTPless token verification
    verifyJwt(tokenCookie)
      .then((mobileNumber) => {
        if (!mobileNumber) {
          return next(
            new HttpException(500, "Auth did not report a mobile number.")
          );
        }
        createUserIfNotExists(mobileNumber)
          .then((res) => {
            if (res.length === 0) {
              return next(
                new HttpException(
                  500,
                  "Could not create user with mobile number."
                )
              );
            } else {
              const _req = req as RequestWithUid;
              _req.uid = res[0]!.id;
              console.log("*****backend->middleware->auth->uid=",res[0]!.id);
              next();
            }
          })
          .catch((err) => {
            next(err);
          });
      })
      .catch((err) => {
        next(new HttpException(500, err));
      });
  } else {
    return next(new HttpException(401, "You were logged out."));
  }
  // SIMPLE_AUTH_END
}

export default authMiddleware;
