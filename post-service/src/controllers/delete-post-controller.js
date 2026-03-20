import { logger } from "../../../user-service/src/utils/logger.js";
import { PostModel } from "../model/postModel.js";
import { publishEvent } from "../rabbitmq/events.js";
import { invalidateRedisCache } from "../utils/clearRedisCache.js";

export const deletPostController = async (req, res) => {
  try {
    logger.info("delete post endpoint hit!");
    const postId = req.params.id;

    const deletePost = await PostModel.findOneAndDelete({
      _id: postId,
      user: req.user.userId,
    });

    if (!deletePost) {
      return res.status(401).json({
        success: false,
        error: true,
        message: "Post not found !",
      });
    }

    // publish post delete method (rabbit mq)->
    await publishEvent("post.deleted", {
      postId: deletePost._id,
      userId: req.user.userId,
      mediaIds:deletePost.mediaIds
    });

    await invalidateRedisCache(req, postId);

    logger.warn("Post deleted successfully ");

    return res.status(201).json({
      success: true,
      error: false,
      message: "Post deleted successfully !",
      data: deletePost,
    });
  } catch (error) {
    logger.error("Error deleting post", error);
    return res.status(500).json({
      success: false,
      error: true,
      message: error.message || error,
    });
  }
};
