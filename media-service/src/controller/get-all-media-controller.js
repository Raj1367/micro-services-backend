import { mediaModel } from "../model/mediaModel.js";
import { logger } from "../utils/logger.js";

export const getAllMediaController = async (req,res) => {
  try {
    const getAllMedias = await mediaModel.find();
    logger.info("fetched media successfully");
    return res.status(200).json({
      success: true,
      error: false,
      message: "media fetched sucessfully",
      data: getAllMedias,
    });
  } catch (error) {
    logger.error("error fetching media");
    return res.status(500).json({
      success: false,
      error: true,
      message: error.message || error,
    });
  }
};
