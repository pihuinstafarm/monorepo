// BUILD ERROR
import { BookingController } from "../controller/BookingController.ts";
import { Router } from "express";
import type { RequestWithUid } from "../middleware/auth.ts";
import type { BookingApiRequestBody, parseDateObject } from "../../types.ts";

const bookingRouter = Router();

bookingRouter.post("/getBookingsDb", (_req, res, next) => {
  const req = _req as RequestWithUid;
  const body = req.body as BookingApiRequestBody["getBookingsDb"];

  new BookingController(req.uid)
    .getBookingsDb()
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

bookingRouter.post("/getOneBookingDb", (_req, res, next) => {
  const req = _req as RequestWithUid;
  const body = req.body as BookingApiRequestBody["getOneBookingDb"];

  new BookingController(req.uid)
    .getOneBookingDb(body.bookingId)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

bookingRouter.post("/createBookingDb", (_req, res, next) => {
  const req = _req as RequestWithUid;
  const body = req.body as BookingApiRequestBody["createBookingDb"];

  new BookingController(req.uid)
    .createBookingDb(body)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

bookingRouter.post("/editBookingDb", (_req, res, next) => {
  const req = _req as RequestWithUid;
  const body = req.body as BookingApiRequestBody["editBookingDb"];

  new BookingController(req.uid)
    .editBookingDb(body.id, body)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

bookingRouter.post("/getPaymentsForBookingDb", (_req, res, next) => {
  const req = _req as RequestWithUid;
  const body = req.body as BookingApiRequestBody["getPaymentsDb"];

  new BookingController(req.uid)
    .getPaymentsDb(body.bookingId)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

bookingRouter.post("/searchCustomers", (_req, res, next) => {
  const req = _req as RequestWithUid;
  const body = req.body as BookingApiRequestBody["searchCustomers"];

  new BookingController(req.uid)
    .searchCustomers(body.query)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

bookingRouter.post("/savePaymentPlan", (_req, res, next) => {
  const req = _req as RequestWithUid;
  const body = req.body as BookingApiRequestBody["savePaymentsDb"];

  new BookingController(req.uid)
    .savePaymentsDb(body.bookingId, body.payments)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

export { bookingRouter };
