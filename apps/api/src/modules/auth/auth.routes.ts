import { Router } from "express";
import { validateBody } from "../../core/middleware/validate.middleware.js";
import { asyncHandler } from "../../core/http/async-handler.js";
import { authController } from "./auth.controller.js";
import { forgotPasswordSchema, loginSchema, resetPasswordSchema, signupSchema, verifyEmailSchema } from "./auth.schemas.js";

export const authRouter = Router();

authRouter.post("/signup", validateBody(signupSchema), asyncHandler(authController.signup));
authRouter.get("/csrf", asyncHandler(authController.csrf));
authRouter.post("/verify-email", validateBody(verifyEmailSchema), asyncHandler(authController.verifyEmail));
authRouter.post("/login", validateBody(loginSchema), asyncHandler(authController.login));
authRouter.post("/refresh", asyncHandler(authController.refresh));
authRouter.post("/logout", asyncHandler(authController.logout));
authRouter.post("/forgot-password", validateBody(forgotPasswordSchema), asyncHandler(authController.forgotPassword));
authRouter.post("/reset-password", validateBody(resetPasswordSchema), asyncHandler(authController.resetPassword));
