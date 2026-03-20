import { mediaModel } from "../model/mediaModel.js";
import { deleteMediaFromCloudinary } from "../utils/cloudinary.js";
import { logger } from "../utils/logger.js";

export const handlePostDeleteEvent = async (event) => {
  console.log(event, "event");
  const { postId, mediaIds } = event;
  try {
    const mediaToDelete = await mediaModel.find({ _id: { $in: mediaIds } });
    for (const media of mediaToDelete) {
      await deleteMediaFromCloudinary(media.publicId);
      await mediaModel.findByIdAndDelete(media._id);
      logger.info(`Deleted media ${media._id} assoicated with this deleted post ${postId}`);
      logger.info(`Process deletion of media for post id ${postId}`)
    }
  } catch (error) {
    logger.error(error, "error occured while deleting media");
  }
};
