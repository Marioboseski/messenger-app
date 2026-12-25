import { Router } from "express";
import * as conversationController from "../controllers/conversationController.js";
import { requireAuth } from "../middlewares/requireAuth.js";

const router = Router();

router.post("/direct", requireAuth, conversationController.openDirectConversation);

export default router;
