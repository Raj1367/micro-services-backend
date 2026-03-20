import { searchPostModel } from "../model/search.js";
import { logger } from "../utils/logger.js";

export const handleSearchCreatePostEvent = async (event) => {
  try {
    const getSearchPost = await searchPostModel.create({
      postId: event.postId,
      userId: event.userId,
      content: event.content,
      createdAt: event.createdAt,
    });
    logger.info(`Search post created ${event.postId} ${getSearchPost.id.toString()}`);
  } catch (error) {
    logger.error(error, "Error handling post creation event");
  }
};
