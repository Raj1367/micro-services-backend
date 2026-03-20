import crypto from "crypto";
import { refreshTokenModel } from "../../model/refresh-token.js";
import { userModel } from "../../model/user-model.js";
import { generateTokens } from "../../utils/generateToken.js";
import { logger } from "../../utils/logger.js";
import { accessTokenCookie, refreshTokenCookie } from "../../utils/cookie-options.js";


export const RefreshTokenController = async (req, res) => {
  try {
    logger.info("Refresh token endpoint hit!");

    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        error: true,
        message: "refresh token not provided",
      });
    }

    // 🔐 HASH incoming token
    const hashedToken = crypto
      .createHash("sha512")
      .update(refreshToken)
      .digest("hex");

    const existingRefreshToken = await refreshTokenModel.findOne({
      token: hashedToken,
    });

    if (!existingRefreshToken || existingRefreshToken.expiresAt < new Date()) {
      return res.status(401).json({
        success: false,
        error: true,
        message: "invalid or expired refresh token",
      });
    }

    const existingUser = await userModel.findById(existingRefreshToken.user);

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        error: true,
        message: "user not found",
      });
    }

    await refreshTokenModel.deleteMany({ user: existingUser._id });
    res.clearCookie("accessToken", accessTokenCookie);
    res.clearCookie("refreshToken", refreshTokenCookie);

    const { accessToken, refreshToken: newRefreshToken } = await generateTokens(
      existingUser._id
    );

    res
      .cookie("accessToken", accessToken, accessTokenCookie)
      .cookie("refreshToken", newRefreshToken, refreshTokenCookie);

    return res.status(201).json({
      success: true,
      error: false,
      message: "Refresh tokens updated successfully",
      tokens: {
        accessToken,
        refreshToken: newRefreshToken,
      },
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: true,
      message: error.message || error,
    });
  }
};
