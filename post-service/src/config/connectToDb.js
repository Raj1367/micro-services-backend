import mongoose from "mongoose";
import { logger } from "../utils/logger.js";

export const connectTODB = () => {
  try {
    mongoose.connect(process.env.MONGODB_URI);
    console.log("connect to database");
    logger.info("connected to database");
  } catch (error) {
    logger.info("error connecting to server");
    console.log(error.message || error);
  }
};
