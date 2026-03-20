import { searchPostModel } from "../model/search.js";
import { logger } from "../utils/logger.js";

export const handleSearchDeletePostEvent = async (event) => {
  try {
    const deleteSearchPost = await searchPostModel.findOneAndDelete({
      postId: event.postId,
    });
    logger.info(`Search post deleted ${event.postId} ${deleteSearchPost.id.toString()}`);
  } catch (error) {
    logger.error(error, "Error handling post delete event");
  }
};
