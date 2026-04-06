import express from "express";
import { auth, checkRole } from "../../middleware/auth.js";
import { upload } from "../../middleware/multer.js";
import { validate } from "../../utils/validation.js";
import {
  createProductValidation,
  updateProductValidation,
  updateStockValidation,
} from "./products.validation.js";
import {
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock,
  getAllProducts,
  getSingleProduct,
  getProductsByCategory,
  getProductsBySubcategory,
} from "./products.service.js";

const router = express.Router();

router.post(
  "/admin/products",
  auth,
  checkRole("admin"),
  upload.array("images", 5),
  validate(createProductValidation),
  createProduct,
);

router.put(
  "/admin/products/:id",
  auth,
  checkRole("admin"),
  upload.array("images", 5),
  validate(updateProductValidation),
  updateProduct,
);

router.delete("/admin/products/:id", auth, checkRole("admin"), deleteProduct);

router.patch(
  "/admin/products/:id/stock",
  auth,
  checkRole("admin"),
  validate(updateStockValidation),
  updateStock,
);

router.get("/products", getAllProducts);
router.get("/products/:id", getSingleProduct);
router.get("/products/category/:categoryId", getProductsByCategory);
router.get("/products/subcategory/:subcategoryId", getProductsBySubcategory);

export default router;
