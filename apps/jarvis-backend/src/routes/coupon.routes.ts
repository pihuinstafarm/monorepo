// BUILD ERROR
import { Router } from "express";
import type { CouponApiRequestBody } from "@repo/jarvis-types";
import { CouponController } from "../controller/CouponController.ts";
import type { RequestWithUid } from "../middleware/auth.ts";

const couponRouter = Router();

couponRouter.post("/getPropertyCouponsDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as CouponApiRequestBody["getPropertyCouponsDb"];

  new CouponController(req.uid)
    .getPropertyCouponsDb(body.propertyId)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      console.log("****** backend->coupon.routes->/getPropertyCouponsDb -> error ******")
      next(err);
    });
});

couponRouter.post("/createCouponDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as CouponApiRequestBody["createCouponDb"];

  new CouponController(req.uid)
    .createCouponDb(
      body.name,
      body.code,
      body.discountPercentage,
      body.flatDiscount,
      body.minBookingAmount,
      body.maxDiscountAmount,
      body.applicableDays,
      body.isActive,
      body.maxUses
    )
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

couponRouter.post("/updateCouponDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as CouponApiRequestBody["updateCouponDb"];

  new CouponController(req.uid)
    .updateCouponDb(
      body.id,
      body.name,
      body.code,
      body.discountPercentage,
      body.flatDiscount,
      body.minBookingAmount,
      body.maxDiscountAmount,
      body.applicableDays,
      body.isActive,
      body.maxUses
    )
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

couponRouter.post("/deleteCouponDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as CouponApiRequestBody["deleteCouponDb"];

  new CouponController(req.uid)
    .deleteCouponDb(body.id)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

couponRouter.post("/addPropertyCouponDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as CouponApiRequestBody["addPropertyCouponDb"];

  new CouponController(req.uid)
    .addPropertyCouponDb(body.propertyId, body.couponId, body.allowed)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

couponRouter.post("/updatePropertyCouponDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as CouponApiRequestBody["updatePropertyCouponDb"];

  new CouponController(req.uid)
    .updatePropertyCouponDb(body.propertyId, body.couponId, body.allowed)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

couponRouter.post("/removePropertyCouponDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as CouponApiRequestBody["removePropertyCouponDb"];

  new CouponController(req.uid)
    .removePropertyCouponDb(body.propertyId, body.couponId)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

couponRouter.post("/calculateCouponDiscountDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as CouponApiRequestBody["calculateCouponDiscountDb"];

  new CouponController(req.uid)
    .calculateCouponDiscountDb(
      body.propertyId,
      body.couponCode,
      body.bookingAmount,
      body.bookingDays
    )
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

couponRouter.post("/getAllCouponsDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as CouponApiRequestBody["getAllCouponsDb"];

  new CouponController(req.uid)
    .getAllCouponsDb()
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

couponRouter.post("/getUserCouponsDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as CouponApiRequestBody["getUserCouponsDb"];

  new CouponController(req.uid)
    .getUserCouponsDb(req.uid)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

export { couponRouter };
