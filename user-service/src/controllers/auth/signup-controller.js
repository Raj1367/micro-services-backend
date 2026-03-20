import { userModel } from "../../model/user-model.js";
import { generateTokens } from "../../utils/generateToken.js";
import { logger } from "../../utils/logger.js";
import { signupValidation } from "../../validation/signup-validation.js";

export const SignupController = async (req, res) => {
  try {
    logger.info("signup user endpoint hit!");

    const { error } = signupValidation(req.body);

    if (error) {
      logger.warn("vlaidation error");
      return res.status(400).json({
        success: false,
        error: true,
        message: error.details[0].message,
      });
    }
    const { username, email, password } = req.body;

    const user = await userModel.findOne({ $or: [{ email }, { username }] });

    if (user) {
      logger.warn("user already exits");
      return res.status(400).json({
        success: false,
        error: true,
        message: "user already exits",
      });
    }

    const createUser = await userModel.create({ username, email, password });

    logger.warn("User created successfully!", {
      id: createUser._id,
      username: createUser.username,
    });

    const { accessToken, refreshToken } = await generateTokens(createUser._id);

    return res.status(201).json({
      success: true,
      error: false,
      message: "User created successfully!",
      data: createUser,
      tokens: {
        accessToken,
        refreshToken,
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
