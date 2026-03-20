import { logger } from "../utils/logger.js";
import jwt from "jsonwebtoken"

export const authenticateRequest = (req, res, next) => {
  const accessToken = req.cookies?.accessToken;
  if (!accessToken) {
    logger.info("Access attempted without access token");

    return res.status(401).json({
      success: false,
      error: true,
      message: "User not logged in!",
    });
  }
  const decoded = jwt.verify(accessToken, process.env.JWT_SECRET);
  req.user = decoded;
  // console.log(req.user)
  next();
};
