import { Router } from "express";
import type { RequestHandler } from "express";

const publicRouter = Router();

publicRouter.post("/login", (req, res) => {
  const { token } = req.body;
  console.log("INCOMING:", token);
  res
    .header("Access-Control-Allow-Credentials", "true")
    .cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 7 * 24 * 3600 * 1000, // valid for 7 days
    })
    .sendStatus(200);
});

publicRouter.post("/logout", (req, res) => {
  const { token } = req.body;
  res
    .header("Access-Control-Allow-Credentials", "true")
    .clearCookie("token")
    .clearCookie("mobileNumber")
    .sendStatus(200);
});

// SIMPLE_AUTH_BEGIN
const simpleLoginHandler: RequestHandler = (req, res) => {
  const { mobileNumber } = req.body;
  console.log("SIMPLE LOGIN REQUEST:", { mobileNumber, body: req.body });
  
  if (!mobileNumber || mobileNumber.length < 10) {
    res.status(400).json({ error: "Invalid mobile number" });
    return;
  }
  
  res
    .header("Access-Control-Allow-Credentials", "true")
    .cookie("mobileNumber", mobileNumber, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 7 * 24 * 3600 * 1000, // valid for 7 days
    })
    .sendStatus(200);
};

publicRouter.post("/simple-login", simpleLoginHandler);
// SIMPLE_AUTH_END

export { publicRouter };
