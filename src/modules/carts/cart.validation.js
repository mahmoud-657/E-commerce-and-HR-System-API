import joi from "joi";

export const addToCartValidation = joi.object({
  productId: joi.string().required(),
  quantity: joi.number().min(1).required(),
});

export const updateCartValidation = joi.object({
  quantity: joi.number().min(1).required(),
});
