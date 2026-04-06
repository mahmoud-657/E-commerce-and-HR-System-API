import express from "express";
import { auth, checkRole } from "../../middleware/auth.js";
import { validate } from "../../utils/validation.js";
import {
  createStaffValidation,
  updateStaffValidation,
} from "./staff.validation.js";
import {
  createStaff,
  getAllStaff,
  getSingleStaff,
  updateStaff,
  deleteStaff,
} from "./staff.service.js";

const router = express.Router();

router.post(
  "/",
  auth,
  checkRole("admin"),
  validate(createStaffValidation),
  createStaff,
);

router.get("/", auth, checkRole("admin"), getAllStaff);
router.get("/:id", auth, checkRole("admin"), getSingleStaff);

router.put(
  "/:id",
  auth,
  checkRole("admin"),
  validate(updateStaffValidation),
  updateStaff,
);

router.delete("/:id", auth, checkRole("admin"), deleteStaff);

export default router;
