import express from "express";
import { SignupController } from "../controllers/auth/signup-controller.js";
import { LoginController } from "../controllers/auth/login-controller.js";
import { LogoutController } from "../controllers/auth/logout-controller.js";
import { RefreshTokenController } from "../controllers/auth/refreshtoken-controller.js";

export const routes = express.Router();

routes.post("/auth/signup", SignupController);
routes.post("/auth/login", LoginController);
routes.post("/auth/refreshToken",RefreshTokenController);
routes.post("/auth/logout", LogoutController);