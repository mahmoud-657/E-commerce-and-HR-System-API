import Joi from "joi";

export const checkoutValidation = Joi.object({
  paymentMethod: Joi.string().valid("cod").required(),
  shippingAddress: Joi.object({
    city: Joi.string().required(),
    street: Joi.string().required(),
    building: Joi.string().required(),
    phone: Joi.string()
      .pattern(/^01[0125]\d{8}$/)
      .required(),
  }).required(),
});

export const updateOrderStatusValidation = Joi.object({
  orderStatus: Joi.string()
    .valid("pending", "processing", "shipped", "delivered", "cancelled")
    .required(),
});
