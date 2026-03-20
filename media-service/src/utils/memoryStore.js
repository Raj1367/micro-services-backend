import multer from "multer";
import { logger } from "../utils/logger.js";

const uploader = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
}).single("file");

const validateFile = (req, res, next) => {
  try {
    if (!req.file) {
      logger.error("File not found!");
      return res.status(400).json({
        success: false,
        error: true,
        message: "File not found!",
      });
    }

    next();
  } catch (error) {
    logger.error("File validation error", error);

    return res.status(500).json({
      success: false,
      error: true,
      message: error.message || error,
    });
  }
};

export const uploadMedia = (req, res, next) => {
  uploader(req, res, (error) => {

    if (error instanceof multer.MulterError) {
      logger.error("Multer error while uploading", error);
      return res.status(400).json({
        success: false,
        error: true,
        message: error.message,
      });
    }

    if (error) {
      logger.error("Unknown error while uploading", error);
      return res.status(500).json({
        success: false,
        error: true,
        message: error.message,
      });
    }

    validateFile(req, res, next);
  });
};