import { searchPostModel } from "../model/search.js";
import { logger } from "../utils/logger.js";

export const searchPostController = async (req, res) => {
  try {
    logger.info(`Search post endpoint hit!`);
    
    const { query } = req.query;

    if (!query || typeof query !== "string") {
      return res.status(400).json({
        success: false,
        error: true,
        message: "Search query is required and must be a string",
      });
    }

    const getSearchPosts = await searchPostModel
      .find({ $text: { $search: query } }, { score: { $meta: "textScore" } })
      .sort({ score: { $meta: "textScore" } })
      .limit(10);

    return res.status(200).json({
      success: true,
      error: false,
      message: "search posts fetched successfully",
      data: getSearchPosts,
    });
  } catch (error) {
    logger.error("Error while searching post", error);
    return res.status(500).json({
      success: false,
      error: true,
      message: error.message || error,
    });
  }
};
