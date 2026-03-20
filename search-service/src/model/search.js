import mongoose from "mongoose";

const searchPostSchema = new mongoose.Schema(
  {
    postId: {
      type: String,
      required: true,
      unique: true,
    },
    userId: {
      type: String,
      required: true,
      index:true
    },
    content: {
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true },
);

//Enables full-text search on content (word matching,relevance scoring)
searchPostSchema.index({ content: "text" });

//Speeds up sorting by latest posts (Avoid sorting in memory)
searchPostSchema.index({ createdAt: "-1" });

export const searchPostModel = mongoose.model("SearchPosts", searchPostSchema);
