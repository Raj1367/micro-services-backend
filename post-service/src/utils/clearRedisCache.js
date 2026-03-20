export const invalidateRedisCache = async (req, postId) => {
  try {

    // delete single post cache
    await req.redisClient.del(`post:${postId}`);

    // delete all paginated post caches
    const keys = await req.redisClient.keys("post:*");

    if (keys.length > 0) {
      await req.redisClient.del(...keys);
    }

    console.log("Redis cache cleared");

  } catch (error) {
    console.log("Cache invalidation error:", error);
  }
};