import express from "express";
import { configDotenv } from "dotenv";
import { logger } from "../src/utils/logger.js";
import cors from "cors";
import helmet from "helmet";
import routes from "./routes/routes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { rateLimiter } from "./utils/rateLimiter.js";
import { connectTODB } from "./config/connectToDb.js";
import cookieParser from "cookie-parser";
import { connectRabbitMQ } from "./rabbitmq/rabbitMqConifig.js";
import { handleSearchCreatePostEvent } from "./events/create-search-post-event.js";
import { consumeEvent } from "./rabbitmq/events.js";
import { handleSearchDeletePostEvent } from "./events/delete-search-post-event.js";

configDotenv();

const PORT = process.env.PORT;

const app = express();
app.use(express.json());
app.use(cors({ origin: "*", credentials: true }));
app.use(helmet());
app.use(cookieParser());

app.use((req, res, next) => {
  logger.info(`Received ${req.method} request to ${req.url}`);
  logger.info(`Request body ${req.body}`);
  next();
});

app.use((req, res, next) => {
  rateLimiter
    .consume(req.ip)
    .then(() => next())
    .catch((e) => {
      logger.warn(`rate limit exceeded`);
      res
        .status(429)
        .json({ success: false, error: true, message: "Too many requests" });
    });
});

app.use("/api/search", routes);

app.use(errorHandler);

const startServer = async () => {
  try {
    connectTODB();
    await connectRabbitMQ();
    await consumeEvent("post.created", handleSearchCreatePostEvent);
    await consumeEvent("post.deleted", handleSearchDeletePostEvent);
    app.listen(PORT, () => {
      console.log(`its alive on PORT:${PORT}`);
      console.log(`view here http://localhost:${PORT}`);
      logger.info("connected to server");
    });
  } catch (error) {
    logger.error("Failed to start server", error);
    process.exit(1);
  }
};

startServer();
