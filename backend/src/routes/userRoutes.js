import { Router } from "express";
import { getUser } from "../controllers/userController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

export const userRoutes = Router();

userRoutes.get("/users/:id", requireAuth, getUser);
