import { orderModel } from "../../database/model/order.model.js";
import { cartModel } from "../../database/model/cart.model.js";
import { productModel } from "../../database/model/product.model.js";

export const checkout = async (req, res) => {
  try {
    const { paymentMethod, shippingAddress } = req.body;

    const cart = await cartModel
      .findOne({ user: req.user.id })
      .populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ msg: "cart is empty" });
    }

    for (const item of cart.items) {
      const product = await productModel.findById(item.product._id);

      if (!product || product.isDeleted) {
        return res.status(404).json({
          msg: "product not found or inactive",
        });
      }

      if (item.quantity > product.stock) {
        return res.status(400).json({
          msg: `insufficient stock for ${product.name}, available quantity is ${product.stock}`,
        });
      }
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const item of cart.items) {
      const product = await productModel.findById(item.product._id);

      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price,
      });

      totalAmount += product.price * item.quantity;

      product.stock = product.stock - item.quantity;

      if (product.stock === 0) {
        product.isDeleted = true;
        product.autoDeletedAt = Date.now();
      }

      await product.save();
    }

    const order = await orderModel.create({
      user: req.user.id,
      items: orderItems,
      totalAmount,
      paymentMethod,
      paymentStatus: "pending",
      orderStatus: "pending",
      shippingAddress,
    });

    cart.items = [];
    cart.totalAmount = 0;
    await cart.save();

    return res.status(201).json({
      msg: "order created successfully",
      order,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await orderModel
      .find({ user: req.user.id })
      .populate("items.product", "name price images")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      msg: "your orders",
      orders,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const getSingleOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await orderModel
      .findOne({ _id: id, user: req.user.id })
      .populate("items.product", "name price images");

    if (!order) {
      return res.status(404).json({ msg: "order not found" });
    }

    return res.status(200).json({
      msg: "your order",
      order,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await orderModel
      .find()
      .populate("user", "name email")
      .populate("items.product", "name price")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      msg: "all orders",
      orders,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus } = req.body;

    const order = await orderModel.findById(id);

    if (!order) {
      return res.status(404).json({ msg: "order not found" });
    }

    order.orderStatus = orderStatus;
    await order.save();

    return res.status(200).json({
      msg: "order status updated successfully",
      order,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};
