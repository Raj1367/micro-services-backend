import { logger } from "../../../user-service/src/utils/logger.js";
import { PostModel } from "../model/postModel.js";


export const getAllPostsController = async (req, res) => {
  try {
    logger.info("get all posts endpoint hit!");

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 25;
    const startIndex = (page - 1) * limit;

    const cacheKey = `post:${page}:${limit}`;
    const cachedPosts = await req.redisClient.get(cacheKey);

    if (cachedPosts) {
      return res.json(JSON.parse(cachedPosts));
    }

    const getallPosts = await PostModel.find()
      .sort({ createdAt: -1 })
      .skip(startIndex)
      .limit(limit);

    logger.warn("Posts fetched successfully ");

    const totalNoPosts = await PostModel.countDocuments();

    const result = {
      getallPosts,
      currentPage: page,
      totalPages: Math.ceil(totalNoPosts / limit),
      totalPosts: totalNoPosts,
    };

    // save your posts from databse into redis for time 5 mins
    await req.redisClient.setex(cacheKey, 300, JSON.stringify(result));

    return res.status(201).json({
      success: true,
      error: false,
      message: "Posts fetched successfully !",
      data: result,
    });
  } catch (error) {
    logger.error("Error fetching posts", error);
    return res.status(500).json({
      success: false,
      error: true,
      message: error.message || error,
    });
  }
};
