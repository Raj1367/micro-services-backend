import { RateLimiterRedis } from "rate-limiter-flexible";
import { rateLimit } from "express-rate-limit";
import Redis from "ioredis";
import { RedisStore } from "rate-limit-redis";
import { logger } from "./logger.js";

const redisClient = new Redis(process.env.REDIS_URL);

/* Server-based rate limit */
export const rateLimiter = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: "middleware",
  points: 10,
  duration: 1,
});

/* IP-based rate limiting for sensitive endpoints */
export const rateLimiterSensitiveEndPoints = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,

  handler: (req, res) => {
    logger.warn(`Sensitive endpoints rate limit exceeded for IP: ${req.ip}`);
    res.status(429).json({
      success: false,
      error: true,
      message: "Too many requests",
    });
  },

  /* RedisStore usage */
  store: new RedisStore({
    sendCommand: (...args) => redisClient.call(...args),
  }),
});