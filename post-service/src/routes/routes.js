import express from "express";
import { createPostController } from "../controllers/create-post-controller.js";
import { authenticateRequest } from "../middleware/authentication.js";
import { getAllPostsController } from "../controllers/get-all-post-controller.js";
import { redisConnection } from "../middleware/redisconnection.js";
import { getPostController } from "../controllers/get-post-controller.js";
import { deletPostController } from "../controllers/delete-post-controller.js";
const routes = express.Router();

routes.use(authenticateRequest, redisConnection);

routes.post("/createpost", createPostController);
routes.get("/getallposts", getAllPostsController);
routes.get("/getpost/:id", getPostController);
routes.delete("/deletepost/:id", deletPostController);
export default routes;
