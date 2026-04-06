import express from "express";
import { auth, checkRole } from "../../middleware/auth.js";
import { validate } from "../../utils/validation.js";
import {
  createCategoryValidation,
  updateCategoryValidation,
} from "./categories.validation.js";
import {
  createCategory,
  updateCategory,
  deleteCategory,
  getAllCategories,
} from "./categories.service.js";
import { getSubcategoriesByCategory } from "../subcategories/subcategories.service.js";

const router = express.Router();

router.post(
  "/",
  auth,
  checkRole("admin"),
  validate(createCategoryValidation),
  createCategory,
);

router.put(
  "/:id",
  auth,
  checkRole("admin"),
  validate(updateCategoryValidation),
  updateCategory,
);

router.delete("/:id", auth, checkRole("admin"), deleteCategory);

router.get("/", getAllCategories);

// code in sybcategory
router.get("/:categoryId/subcategories", getSubcategoriesByCategory);

export default router;
