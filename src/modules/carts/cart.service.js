import { cartModel } from "../../database/model/cart.model.js";
import { productModel } from "../../database/model/product.model.js";

export const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    const product = await productModel.findById(productId);

    if (!product || product.isDeleted) {
      return res.status(404).json({ msg: "product not found or inactive" });
    }

    if (quantity > product.stock) {
      return res.status(400).json({
        msg: `only ${product.stock} items available in stock`,
      });
    }

    let cart = await cartModel.findOne({ user: req.user.id });

    if (!cart) {
      cart = await cartModel.create({
        user: req.user.id,
        items: [
          {
            product: productId,
            quantity,
          },
        ],
        totalAmount: product.price * quantity,
      });
    } else {
      const item = cart.items.find(
        (item) => item.product.toString() === productId,
      );

      if (item) {
        const newQuantity = item.quantity + quantity;

        if (newQuantity > product.stock) {
          return res.status(400).json({
            msg: `only ${product.stock} items available in stock`,
          });
        }

        item.quantity = newQuantity;
      } else {
        cart.items.push({
          product: productId,
          quantity,
        });
      }

      let total = 0;

      for (const cartItem of cart.items) {
        const productData = await productModel.findById(cartItem.product);

        if (productData) {
          total += productData.price * cartItem.quantity;
        }
      }

      cart.totalAmount = total;
      await cart.save();
    }

    const populatedCart = await cartModel
      .findOne({ user: req.user.id })
      .populate("items.product", "name price stock images");

    return res.status(200).json({
      msg: "item added to cart successfully",
      cart: populatedCart,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const getCart = async (req, res) => {
  try {
    const cart = await cartModel
      .findOne({ user: req.user.id })
      .populate("items.product", "name price stock images");

    if (!cart) {
      return res.status(200).json({
        msg: "cart is empty",
        cart: null,
      });
    }

    return res.status(200).json({
      msg: "cart listed successfully",
      cart,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    const product = await productModel.findById(productId);

    if (!product || product.isDeleted) {
      return res.status(404).json({ msg: "product not found or inactive" });
    }

    if (quantity > product.stock) {
      return res.status(400).json({
        msg: `only ${product.stock} items available in stock`,
      });
    }

    const cart = await cartModel.findOne({ user: req.user.id });

    if (!cart) {
      return res.status(404).json({ msg: "cart not found" });
    }

    const item = cart.items.find(
      (item) => item.product.toString() === productId,
    );

    if (!item) {
      return res.status(404).json({ msg: "product not found in cart" });
    }

    item.quantity = quantity;

    let total = 0;

    for (const cartItem of cart.items) {
      const productData = await productModel.findById(cartItem.product);

      if (productData) {
        total += productData.price * cartItem.quantity;
      }
    }

    cart.totalAmount = total;
    await cart.save();

    const populatedCart = await cartModel
      .findOne({ user: req.user.id })
      .populate("items.product", "name price stock images");

    return res.status(200).json({
      msg: "cart item updated successfully",
      cart: populatedCart,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const removeCartItem = async (req, res) => {
  try {
    const { productId } = req.params;

    const cart = await cartModel.findOne({ user: req.user.id });

    if (!cart) {
      return res.status(404).json({ msg: "cart not found" });
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId,
    );

    let total = 0;

    for (const cartItem of cart.items) {
      const productData = await productModel.findById(cartItem.product);

      if (productData) {
        total += productData.price * cartItem.quantity;
      }
    }

    cart.totalAmount = total;
    await cart.save();

    return res.status(200).json({
      msg: "item removed from cart successfully",
      cart,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const clearCart = async (req, res) => {
  try {
    const cart = await cartModel.findOne({ user: req.user.id });

    if (!cart) {
      return res.status(404).json({ msg: "cart not found" });
    }

    cart.items = [];
    cart.totalAmount = 0;

    await cart.save();

    return res.status(200).json({
      msg: "cart cleared successfully",
      cart,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};
