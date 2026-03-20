import { refreshTokenModel } from "../../model/refresh-token.js";
import { logger } from "../../utils/logger.js";
import crypto from "crypto";

export const LogoutController = async (req, res) => {
  try {
    logger.info("logout endpoint hit!");

    const accessToken = req.cookies?.accessToken;
    const refreshToken = req.cookies?.refreshToken;

    if (!accessToken) {
      return res.status(400).json({
        success: false,
        error: true,
        message: "access token not found plz login",
      });
    }

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        error: true,
        message: "refresh token not found plz login",
      });
    }

    const hashedRefreshToken = crypto
      .createHash("sha512")
      .update(refreshToken)
      .digest("hex");

    const existingRefreshToken = await refreshTokenModel.findOne({
      token: hashedRefreshToken,
    });

    if (!existingRefreshToken) {
      logger.warn("refresh token not found");
      return res.status(400).json({
        success: false,
        error: true,
        message: "Invalid refresh token",
      });
    }

    await refreshTokenModel.deleteOne({ _id: existingRefreshToken._id });
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    return res.status(200).json({
      success: true,
      error: false,
      message: "Logout successfully",
    });
  } catch (error) {
    logger.error(error);
    return res.status(500).json({
      success: false,
      error: true,
      message: error.message || error,
    });
  }
};
