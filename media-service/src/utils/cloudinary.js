import { v2 as cloudinary } from "cloudinary";
import { logger } from "./logger.js";
import { configDotenv } from "dotenv";

configDotenv();

cloudinary.config({
  cloud_name: process.env.CLOUDIANRY_CLOUD_NAME,
  api_key: process.env.CLOUDIANRY_API_KEY,
  api_secret: process.env.CLOUDIANRY_API_SECRET,
});

export const uploadMediaToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: "auto",
        folder: "micro-services",
      },
      (error, result) => {
        if (error) {
          logger.error("Error uploading media to Cloudinary", error);
          reject(error);
        } else {
          resolve(result);
        }
      },
    );

    uploadStream.end(file.buffer);
  });
};

export const deleteMediaFromCloudinary = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
        logger.info("Media successfully deleted from Cloudinary");
        return result
  } catch (error) {
    logger.error("Error deleting media from Cloudinary", error);
  }
};
