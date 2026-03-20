import { logger } from "../../../user-service/src/utils/logger.js";
import { PostModel } from "../model/postModel.js";

export const getPostController = async (req, res) => {
  try {
    logger.info("get post endpoint hit!");

    const postId = req.params.id;
    const cacheKey = `post:${postId}`;
    const cachedPost = await req.redisClient.get(cacheKey);

    if (cachedPost) {
      return res.json(JSON.parse(cachedPost));
    }

    const getPost = await PostModel.findById(postId);

    if (!getPost) {
      return res.status(401).json({
        success: false,
        error: true,
        message: "Post not found !",
      });
    }

    logger.warn("Post fetched successfully ");

    // save your posts from databse into redis for time 5 mins
    await req.redisClient.setex(cacheKey, 3600, JSON.stringify(getPost));

    return res.status(201).json({
      success: true,
      error: false,
      message: "Post fetched successfully !",
      data: getPost,
    });

  } catch (error) {
    logger.error("Error fetching post", error);
    return res.status(500).json({
      success: false,
      error: true,
      message: error.message || error,
    });
  }
};
