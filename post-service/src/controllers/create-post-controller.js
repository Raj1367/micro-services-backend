import { mediaModel } from "../../../media-service/src/model/mediaModel.js";
import { logger } from "../../../user-service/src/utils/logger.js";
import { PostModel } from "../model/postModel.js";
import { publishEvent } from "../rabbitmq/events.js";
import { invalidateRedisCache } from "../utils/clearRedisCache.js";
import { createPostValidation } from "../validation/content-validation.js";

export const createPostController = async (req, res) => {
  try {
    logger.info("create post endpoint hit!");

    const { error } = createPostValidation(req.body);

    if (error) {
      logger.warn("validation error");
      return res.status(400).json({
        success: false,
        error: true,
        message: error.details[0].message,
      });
    }
    const { content, mediaIds } = req.body;

    const createPost = await PostModel.create({
      user: req.user?.userId,
      content,
      mediaIds: mediaIds || [],
    });

    await publishEvent("post.created", {
      postId: createPost._id.toString(),
      userId: createPost.user.toString(),
      content: createPost.content,
      createdAt: createPost.createdAt,
    });

    await invalidateRedisCache(req, createPost._id.toString());

    logger.warn("Post created successfully ", { id: createPost._id });

    return res.status(201).json({
      success: true,
      error: false,
      message: "Post created successfully !",
      data: createPost,
    });
  } catch (error) {
    logger.error("Error creating post", error);
    return res.status(500).json({
      success: false,
      error: true,
      message: error.message || error,
    });
  }
};
