import express from "express";
import { authenticateRequest } from "../middleware/authentication.js";
import { redisConnection } from "../middleware/redisConnection.js";
import { searchPostController } from "../controllers/search-post-controller.js";
const routes = express.Router();

routes.use(authenticateRequest, redisConnection);

routes.get("/getallsearchposts", searchPostController);

export default routes;
