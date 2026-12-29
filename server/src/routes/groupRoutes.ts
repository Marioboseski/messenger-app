import { Router } from "express";
import * as groupController from "../controllers/groupController.js";
import { requireAuth } from "../middlewares/requireAuth.js";

const router = Router();

router.post("/", requireAuth, groupController.createGroup);

export default router;
