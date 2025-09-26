// BUILD ERROR
import { UserController } from "../controller/UserController.ts";
import { Router } from "express";
import type { RequestWithUid } from "../middleware/auth.ts";
import type { UserApiRequestBody } from "../../types.ts";

const userRouter = Router();

userRouter.post("/getUser", (_req, res, next) => {
  const req = _req as RequestWithUid;
  const body = req.body as UserApiRequestBody["getUser"];

  new UserController(req.uid)
    .getUser()
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      console.error("Error in getUser:", err); 
      next(err);
    });
});

userRouter.post("/searchUserExceptMe", (_req, res, next) => {
  const req = _req as RequestWithUid;
  const body = req.body as UserApiRequestBody["searchUserExceptMe"];

  new UserController(req.uid)
    .searchUserExceptMe(body.query)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

userRouter.post("/updateProfile", (_req, res, next) => {
  const req = _req as RequestWithUid;
  const body = req.body as UserApiRequestBody["updateProfile"];

  new UserController(req.uid)
    .updateProfile(body)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

export { userRouter };
