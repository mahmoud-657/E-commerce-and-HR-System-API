import express from "express";
import { auth, checkRole } from "../../middleware/auth.js";
import { validate } from "../../utils/validation.js";
import {
  createSubcategoryValidation,
  updateSubcategoryValidation,
} from "./subcategories.validation.js";
import {
  createSubcategory,
  updateSubcategory,
  deleteSubcategory,
  getSingleSubcategory,
} from "./subcategories.service.js";

const router = express.Router();

router.post(
  "/",
  auth,
  checkRole("admin"),
  validate(createSubcategoryValidation),
  createSubcategory,
);

router.put(
  "/:id",
  auth,
  checkRole("admin"),
  validate(updateSubcategoryValidation),
  updateSubcategory,
);

router.delete("/:id", auth, checkRole("admin"), deleteSubcategory);

router.get("/:id", getSingleSubcategory);

export default router;
