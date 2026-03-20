import { refreshTokenModel } from "../../model/refresh-token.js";
import { userModel } from "../../model/user-model.js";
import { accessTokenCookie, refreshTokenCookie } from "../../utils/cookie-options.js";
import { generateTokens } from "../../utils/generateToken.js";
import { logger } from "../../utils/logger.js";
import { loginValidation } from "../../validation/login-validation.js";

export const LoginController = async (req, res) => {
  try {
    logger.info("login user endpoint hit!");

    const { error } = loginValidation(req.body);

    if (error) {
      logger.warn("validation error");
      return res.status(400).json({
        success: false,
        error: true,
        message: error.details[0].message,
      });
    }

    const { email, password } = req.body;

    const exisitingUser = await userModel.findOne({ email });

    if (!exisitingUser) {
      logger.warn("user already exits", error.details[0].message);
      return res.status(400).json({
        success: false,
        error: true,
        message: "user already exits",
      });
    }

    //valid password
    const isValidPassword = await exisitingUser.comparePassword(password);

    if (!isValidPassword) {
      logger.warn("invalid password");
      return res.status(400).json({
        success: false,
        error: true,
        message: "invalid password",
      });
    }

    await refreshTokenModel.deleteMany({ user: exisitingUser._id });

    const { accessToken, refreshToken } = await generateTokens(
      exisitingUser._id,
    );

    res
      .cookie("accessToken", accessToken, accessTokenCookie)
      .cookie("refreshToken", refreshToken, refreshTokenCookie);

    return res.status(201).json({
      success: true,
      error: false,
      message: "User login successfully!",
      data: exisitingUser,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: true,
      message: error.message || error,
    });
  }
};
