import { Router } from "express";
import * as messageController from "../controllers/messageController.js";
import { requireAuth } from "../middlewares/requireAuth.js";

const router = Router({ mergeParams: true });

router.get("/", requireAuth, messageController.getMessages);
router.post("/", requireAuth, messageController.sendMessage);
router.post("/read", requireAuth, messageController.markAsRead);

export default router;