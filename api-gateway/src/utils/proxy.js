// Import express-http-proxy
// This package allows an Express server to forward (proxy) requests to another service
import proxy from "express-http-proxy";

// Import custom logger utility to log errors and responses
import { logger } from "./logger.js";

/* -------------------------------------------------------------------------- */
/*                         Common Proxy Configuration                         */
/* -------------------------------------------------------------------------- */

const proxyOptions = {
  // This function modifies the request path before forwarding it
  // Example:
  // Incoming request:  /v1/users
  // Forwarded request: /api/users
  proxyReqPathResolver: (req) => {
    return req.originalUrl.replace(/^\/v1/, "/api");
  },

  // Handles errors that occur while proxying requests
  // For example: service unavailable, timeout, connection error
  proxyErrorHandler: (err, res, next) => {
    // Log the proxy error
    logger.error(`Proxy error ${err.message}`);
    logger.error("Proxy error", err);
    // Send a 500 error response back to the client
    return res.status(500).json({
      success: false,
      error: true,
      message: err.message || "Internal server error",
    });
  },
};

/* -------------------------------------------------------------------------- */
/*                      Proxy Handler Factory Function                        */
/* -------------------------------------------------------------------------- */

// This function returns a configured proxy middleware
// SERVICE_URL is the URL of the microservice where requests will be forwarded
export const proxyHandler = (SERVICE_URL) => {
  return proxy(SERVICE_URL, {
    // Spread common proxy options defined above
    ...proxyOptions,

    /* ---------------------------------------------------------------------- */
    /*                    Modify Proxy Request Before Sending                 */
    /* ---------------------------------------------------------------------- */

    // Allows modification of the outgoing request options
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
      // Ensure headers object exists
      proxyReqOpts.headers = proxyReqOpts.headers || {};

      // Force request Content-Type to JSON
      // Useful when forwarding API requests to microservices
      const contentType = srcReq.headers["content-type"] || "";
      if (!contentType.includes("multipart/form-data")) {
        proxyReqOpts.headers["Content-Type"] = "application/json";
      }
      // Return modified request options
      return proxyReqOpts;
    },

    /* ---------------------------------------------------------------------- */
    /*                     Modify Response From Target Service                */
    /* ---------------------------------------------------------------------- */

    // This function runs when a response is received from the target service
    userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
      // Log the status code returned from the service
      logger.info(`Response received from user service ${proxyRes.statusCode}`);

      // Return response data to the original client
      return proxyResData;
    },
  });
};
