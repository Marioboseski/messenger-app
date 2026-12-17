import { Router } from "express";
import * as authController from "../controllers/authController.js";
import { requireAuth } from "../middlewares/requireAuth.js";
import { validateBody } from "../middlewares/validate.js";
import { loginSchema, refreshTokenSchema, registerSchema } from "../schemas/authSchemas.js";

const router = Router();

router.post("/register", validateBody(registerSchema), authController.register);
router.post("/login", validateBody(loginSchema), authController.login);
router.post("/refresh", validateBody(refreshTokenSchema), authController.refresh);
router.post("/logout", validateBody(refreshTokenSchema), authController.logout);
router.get("/me", requireAuth, authController.me);

export default router;
