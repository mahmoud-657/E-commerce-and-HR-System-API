import joi from "joi";

export const createCategoryValidation = joi.object({
  name: joi.string().min(3).max(30).required(),
});

export const updateCategoryValidation = joi.object({
  name: joi.string().min(3).max(30).required(),
});
