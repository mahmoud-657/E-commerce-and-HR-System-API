import express from "express";
import { auth } from "../../middleware/auth.js";
import { validate } from "../../utils/validation.js";
import {
  addToCartValidation,
  updateCartValidation,
} from "./cart.validation.js";
import {
  addToCart,
  getCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "./cart.service.js";

const router = express.Router();

router.post("/", auth, validate(addToCartValidation), addToCart);
router.get("/", auth, getCart);
router.put("/:productId", auth, validate(updateCartValidation), updateCartItem);
router.delete("/:productId", auth, removeCartItem);
router.delete("/", auth, clearCart);

export default router;
