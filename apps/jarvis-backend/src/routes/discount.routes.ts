// BUILD ERROR
import { Router } from "express";
import type { DiscountApiRequestBody } from "../../types.ts";
import { DiscountController } from "../controller/DiscountController.ts";
import type { RequestWithUid } from "../middleware/auth.ts";

const discountRouter = Router();

discountRouter.post("/getDiscountPlansDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as DiscountApiRequestBody["getDiscountPlansDb"];

  new DiscountController(req.uid)
    .getDiscountPlansDb(body.propertyId)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      console.log("****** backend->discount.routes->/getDiscountPlansDb -> error ******")
      next(err);
    });
});

discountRouter.post("/createDiscountPlanDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as DiscountApiRequestBody["createDiscountPlanDb"];

  new DiscountController(req.uid)
    .createDiscountPlanDb(body.propertyId, body.name, body.isActive)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

discountRouter.post("/updateDiscountPlanDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as DiscountApiRequestBody["updateDiscountPlanDb"];

  new DiscountController(req.uid)
    .updateDiscountPlanDb(body.id, body.name, body.isActive)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

discountRouter.post("/deleteDiscountPlanDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as DiscountApiRequestBody["deleteDiscountPlanDb"];

  new DiscountController(req.uid)
    .deleteDiscountPlanDb(body.id)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

discountRouter.post("/addDiscountPlanValueDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as DiscountApiRequestBody["addDiscountPlanValueDb"];

  new DiscountController(req.uid)
    .addDiscountPlanValueDb(body.discountPlanId, body.minDays, body.discountPercentage, body.flatDiscount)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

discountRouter.post("/updateDiscountPlanValueDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as DiscountApiRequestBody["updateDiscountPlanValueDb"];

  new DiscountController(req.uid)
    .updateDiscountPlanValueDb(body.id, body.minDays, body.discountPercentage, body.flatDiscount)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

discountRouter.post("/deleteDiscountPlanValueDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as DiscountApiRequestBody["deleteDiscountPlanValueDb"];

  new DiscountController(req.uid)
    .deleteDiscountPlanValueDb(body.id)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

export { discountRouter }; 