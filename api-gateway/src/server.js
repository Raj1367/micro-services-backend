import express from "express";
import { configDotenv } from "dotenv";
import { logger } from "../src/utils/logger.js";
import cors from "cors";
import helmet from "helmet";
import { rateLimitOptions } from "./utils/rateLimiter.js";
import { proxyHandler } from "./utils/proxy.js";
import { errorHandler } from "./middleware/errorHandler.js";
import cookieParser from "cookie-parser";
import { validateToken } from "./middleware/authorization.js";

configDotenv();

const PORT = process.env.PORT;

const app = express();

app.use(helmet());
app.use(express.json());
app.use(cors({ origin: "*",credentials:true }));
app.use(cookieParser());

app.use(rateLimitOptions);

app.use((req, res, next) => {
  logger.info(`Received ${req.method} request to ${req.url}`);
  logger.info(`Request body ${req.body}`);
  next();
});

//PROXY (to redicrect)
app.use("/v1/auth", proxyHandler(process.env.USER_SERVICE_URL));
app.use("/v1/post", validateToken, proxyHandler(process.env.POST_SERVICE_URL));
app.use("/v1/media",validateToken,proxyHandler(process.env.MEDIA_SERVICE_URL))
app.use("/v1/search",validateToken,proxyHandler(process.env.SEARCH_SERVICE_URL))

app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`API GATEWAY is running on port ${PORT}`);
  logger.info(
    `User service is running on port ${process.env.USER_SERVICE_URL}`,
  );
  logger.info(
    `Post service is running on port ${process.env.POST_SERVICE_URL}`,
  );
  logger.info(
    `Media service is running on port ${process.env.MEDIA_SERVICE_URL}`,
  );
  logger.info(
    `Media service is running on port ${process.env.SEARCH_SERVICE_URL}`,
  );
  logger.info(`Redis Url ${process.env.REDIS_URL}`);
});
