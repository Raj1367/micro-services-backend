import Redis from "ioredis";
import { logger } from "../utils/logger.js";
import { configDotenv } from "dotenv";
configDotenv();

// Create Redis client
export const redisClient = new Redis(process.env.REDIS_URL);

// When Redis connects
redisClient.on("connect", () => {
  logger.info("Redis connected successfully");
});

// When Redis throws an error
redisClient.on("error", (error) => {
  logger.error("Redis connection error", error);
});