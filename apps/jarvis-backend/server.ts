// import "module-alias/register";
// import "./paths.ts";

import * as dotenv from "dotenv";
dotenv.config();
// Check env
if (process.env["NODE_ENV"] === undefined) {
  throw new Error("Set NODE_ENV in .env");
}
// OTPLESS_BEGIN
// if (
//   !process.env["OTPLESS_APPID"] ||
//   !process.env["OTPLESS_CLIENTID"] ||
//   !process.env["OTPLESS_CLIENTSECRET"]
// ) {
//   throw new Error("Missing OTPLESS config");
// }
// OTPLESS_END

// BUILD ERROR
import "./src/firebase/index.ts";
import router from "./src/app.ts";
import { publicRouter } from "./src/routes/public.routes.ts";
import express from "express";
import { logger, logRequest } from "./src/middleware/logging.ts";
import { errorHandler, HttpException } from "./src/middleware/errorHandler.ts";
import authMiddleware from "./src/middleware/auth.ts";
import cors from "cors";
import bodyParser from "body-parser";
import cookieParser from "cookie-parser";

const app = express();
app.use(cookieParser());
app.use(bodyParser.json());

const origins: string[] = [];
// if (process.env["NODE_ENV"] === "development") {
//   origins.push("http://localhost:8081");
// }
if (process.env["NODE_ENV"] === "development") {
  origins.push(
    "https://jarvis-v2.instafarms.in",
    "https://jarvis.instafarms.in",  // just to check 
    "exp://172.16.14.86:8081",      // Android development build
    "http://localhost:8081",         // Local development
    "http://172.16.14.86:8081" ,      // Local network development
        "http://172.16.14.86:8081",
         "http://192.168.43.125:8081"   
  );// new dev URL
}
if (process.env["NODE_ENV"] === "production") {
  origins.push("https://jarvis.instafarms.in");
}
app.use(
  cors({
    origin: process.env["NODE_ENV"] === "development" ? true : origins, // Allow all origins in development
    credentials: true,
  })
);


app.get("/v1/hello", (req, res) => {
  res.send("Hello World");
});

app.use(logRequest);
app.use("/v1", publicRouter);
app.use(authMiddleware);
app.use("/v1", router);

app.use("*", (req, res, next) => {
  throw new HttpException(404, "Not Found");
});
app.use(errorHandler);

const port = process.env.PORT;
// app.listen(port, () => {
//   logger.info(`Server listening on port ${port}`);
// });
app.listen(port, "0.0.0.0", () => {
  logger.info(`Server listening on port ${port}`);
});
