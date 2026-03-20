import { uploadMediaToCloudinary } from "../utils/cloudinary.js";
import { logger } from "../utils/logger.js";
import { mediaModel } from "../model/mediaModel.js";

export const uploadMediaController = async (req, res) => {
  try {
    if (!req.file) {
      logger.error("file not found, please upload a file !");
      return res.status(400).json({
        success: false,
        error: true,
        message: "file not found, please upload a file !",
      });
    }

    const { originalname, mimetype } = req.file;
    const userId = req.user.userId;
    logger.info(`File details: Name=${originalname}, Type=${mimetype}`);
    logger.info("upload to cloudinary started...");

    const cloudinaryUploadResult = await uploadMediaToCloudinary(req.file);
    logger.info(
      `cloudinary upload successfully public Id - ${cloudinaryUploadResult.public_id}`,
    );

    const createMedia = await mediaModel.create({
      publicId: cloudinaryUploadResult.public_id,
      originalName: originalname,
      mimeType: mimetype,
      url: cloudinaryUploadResult.secure_url,
      userId,
    });

    return res.status(201).json({
      success: true,
      error: false,
      message: "media created successfully!",
      data: createMedia,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: true,
      message: error.message || error,
    });
  }
};
