import { Router } from "express";
import * as conversationController from "../controllers/conversationController.js";
import { requireAuth } from "../middlewares/requireAuth.js";

const router = Router();

router.post("/direct", requireAuth, conversationController.openDirectConversation);
router.get("/:id", requireAuth, conversationController.getConversation);

export default router;
