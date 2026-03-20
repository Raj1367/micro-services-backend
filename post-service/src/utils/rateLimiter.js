// Import RateLimiterRedis from rate-limiter-flexible
// This library helps limit how many requests a user can make in a given time
import { RateLimiterRedis } from "rate-limiter-flexible";

// Import express-rate-limit middleware for Express apps
// It is used to apply rate limiting based on IP addresses
import { rateLimit } from "express-rate-limit";

// Import Redis client library
// Redis is used as a distributed store so rate limits work across multiple servers
import Redis from "ioredis";

// Import RedisStore adapter for express-rate-limit
// This allows express-rate-limit to store rate limit data in Redis instead of memory
import { RedisStore } from "rate-limit-redis";

// Import custom logger utility for logging warnings/errors
import { logger } from "./logger.js";


// Create Redis client instance using REDIS_URL from environment variables
// This connects our app to the Redis server
const redisClient = new Redis(process.env.REDIS_URL);


/* -------------------------------------------------------------------------- */
/*                    Server-based rate limit (Global Limiter)                */
/* -------------------------------------------------------------------------- */

// Create a Redis-based rate limiter using rate-limiter-flexible
export const rateLimiter = new RateLimiterRedis({

  // Redis client used to store rate limit counters
  storeClient: redisClient,

  // Prefix added to all Redis keys for this limiter
  // Helps avoid collisions with other Redis keys
  keyPrefix: "middleware",

  // Number of allowed requests
  // Here a user can make 10 requests
  points: 10,

  // Time window in seconds
  // Here the 10 requests are allowed per 1 second
  duration: 1,
});


/* -------------------------------------------------------------------------- */
/*              IP-based Rate Limiting for Sensitive Endpoints                */
/* -------------------------------------------------------------------------- */

// Middleware to protect sensitive endpoints (like login, OTP, password reset)
export const rateLimiterSensitiveEndPoints = rateLimit({

  // Time window for rate limiting (15 minutes)
  windowMs: 15 * 60 * 1000,

  // Maximum requests allowed per IP in the given window
  // Here an IP can make up to 50 requests in 15 minutes
  max: 50,

  // Adds rate limit information in response headers (modern standard headers)
  standardHeaders: true,

  // Disables legacy X-RateLimit-* headers
  legacyHeaders: false,


  // Custom handler when rate limit is exceeded
  handler: (req, res) => {

    // Log warning with the IP that exceeded the limit
    logger.warn(`Sensitive endpoints rate limit exceeded for IP: ${req.ip}`);

    // Send HTTP 429 (Too Many Requests) response
    res.status(429).json({
      success: false,
      error: true,
      message: "Too many requests",
    });
  },


  /* ------------------------------------------------------------------------ */
  /*                         Redis Store Configuration                        */
  /* ------------------------------------------------------------------------ */

  // Configure RedisStore so rate-limit data is stored in Redis
  // This is important for scaling across multiple servers
  store: new RedisStore({

    // Function used by the store to send Redis commands
    // It forwards commands to the ioredis client
    sendCommand: (...args) => redisClient.call(...args),
  }),
});