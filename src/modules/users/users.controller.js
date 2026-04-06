import express from "express";
import { auth } from "../../middleware/auth.js";
import { upload } from "../../middleware/multer.js";
import { validate } from "../../utils/validation.js";
import { updateProfileValidation } from "./users.validation.js";

import {
  getProfile,
  updateProfile,
  deleteProfile,
  uploadAvatar,
} from "./users.service.js";

const router = express.Router();

router.get("/profile", auth, getProfile);
router.put("/profile", auth, validate(updateProfileValidation), updateProfile);
router.delete("/profile", auth, deleteProfile);
router.post("/upload-avatar", auth, upload.single("avatar"), uploadAvatar);
export default router;
