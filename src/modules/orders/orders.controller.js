import express from "express";
import { auth, checkRole } from "../../middleware/auth.js";
import { validate } from "../../utils/validation.js";
import {
  checkoutValidation,
  updateOrderStatusValidation,
} from "./orders.validation.js";
import {
  checkout,
  getMyOrders,
  getSingleOrder,
  getAllOrders,
  updateOrderStatus,
} from "./orders.service.js";

const router = express.Router();

router.post("/orders/checkout", auth, validate(checkoutValidation), checkout);
router.get("/orders", auth, getMyOrders);
router.get("/orders/:id", auth, getSingleOrder);

router.get("/admin/orders", auth, checkRole("admin"), getAllOrders);
router.patch(
  "/admin/orders/:id/status",
  auth,
  checkRole("admin"),
  validate(updateOrderStatusValidation),
  updateOrderStatus,
);

export default router;
