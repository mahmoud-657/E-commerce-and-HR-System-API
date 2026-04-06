
import express from "express";
import {
  signup,
  login,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
} from "./auth.service.js";

import {
  signupValidation,
  loginValidation,
  forgotPasswordValidation,
  resendVerificationValidation,
  resetPasswordValidation,
} from "./auth.validation.js";

import { validate } from "../../utils/validation.js";

const router = express.Router();

router.post("/signup", validate(signupValidation), signup);
router.post("/login", validate(loginValidation), login);
router.post("/verify-email/:token", verifyEmail);
router.post(
  "/resend-verification",
  validate(resendVerificationValidation),
  resendVerification,
);
router.post(
  "/forgot-password",
  validate(forgotPasswordValidation),
  forgotPassword,
);
router.post(
  "/reset-password/:token",
  validate(resetPasswordValidation),
  resetPassword,
);

export default router;
