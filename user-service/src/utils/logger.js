import winston from "winston";

export const logger = winston.createLogger({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  format: winston.format.combine(
    winston.format.timestamp(),          
    winston.format.errors({ stack: true }), // full stack trace.
    winston.format.splat(),  // placeholder formatting
    winston.format.json() // json
  ),
  defaultMeta: { service: "user-service" },
  transports: [   // output destination
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
    new winston.transports.File({ filename: "error-log", level: ":error" }),
    new winston.transports.File({ filename: "combine-log" }),
  ],
});

