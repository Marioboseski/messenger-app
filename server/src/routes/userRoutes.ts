import { Router } from "express";
import * as userController from "../controllers/userController.js";
import { requireAuth } from "../middlewares/requireAuth.js";

const router = Router();

router.get("/search", requireAuth, userController.searchUsers);

export default router;
