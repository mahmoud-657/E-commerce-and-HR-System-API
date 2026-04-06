import joi from "joi";

export const createProductValidation = joi.object({
  name: joi.string().min(3).max(30).required(),
  description: joi.string().min(10).max(100).required(),
  price: joi.number().min(0).required(),
  stock: joi.number().min(0).required(),
  category: joi.string().required(),
  subcategory: joi.string().required(),
});

export const updateProductValidation = joi.object({
  name: joi.string().min(3).max(30),
  description: joi.string().min(10).max(100),
  price: joi.number().min(0),
  stock: joi.number().min(0),
  category: joi.string(),
  subcategory: joi.string(),
});

export const updateStockValidation = joi.object({
  stock: joi.number().min(0).required(),
});
