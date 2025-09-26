import express from "express";
import type { Request, Response, NextFunction }  from "express";
import { propertyRouter } from "./routes/property.routes.ts";
import { userRouter } from "./routes/user.routes.ts";
import { bookingRouter } from "./routes/booking.routes.ts";
import { discountRouter } from "./routes/discount.routes.ts";
import { couponRouter } from "routes/coupon.routes.ts";
// BUILD ERROR

const router = express.Router();

router.get("/hello", (req: Request, res: Response, next: NextFunction) => {
  res.send("Hello World");
});

router.use(propertyRouter);
router.use(userRouter);
router.use(bookingRouter);
router.use(discountRouter);
router.use(couponRouter)

export default router;
