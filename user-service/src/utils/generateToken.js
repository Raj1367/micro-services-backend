import jwt from "jsonwebtoken";
import crypto from "crypto";
import { refreshTokenModel } from "../model/refresh-token.js";

export const generateTokens = async (userId) => {
  
  const accessToken = jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  // raw token (client)
  const refreshTokenValue = crypto.randomBytes(40).toString("hex");

  // hashed token (DB)
  const hashedRefreshToken = crypto
    .createHash("sha512")
    .update(refreshTokenValue)
    .digest("hex");

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await refreshTokenModel.create({
    token: hashedRefreshToken, // ✅ hashed
    user: userId,
    expiresAt,
  });

  return {
    accessToken,
    refreshToken: refreshTokenValue, // ✅ raw
  };
};