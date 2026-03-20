import express from "express";
import { uploadMediaController } from "../controller/upload-media-controller.js";
import { authenticateRequest } from "../middleware/authentication.js";
import { uploadMedia } from "../utils/memoryStore.js";
import { getAllMediaController } from "../controller/get-all-media-controller.js";

const routes = express.Router();

routes.use(authenticateRequest);

routes.post("/uploadmedia", uploadMedia, uploadMediaController);
routes.get("/getallmedias", getAllMediaController);

export default routes;
