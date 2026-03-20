import { redisClient } from "../config/connectToRedis.js";


export const redisConnection = (req, res, next) => {
  req.redisClient = redisClient;
  next();
};
