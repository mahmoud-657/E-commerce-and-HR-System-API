import joi from "joi";

export const createSubcategoryValidation = joi.object({
  name: joi.string().min(3).max(30).required(),
  category: joi.string().required(),
});

export const updateSubcategoryValidation = joi.object({
  name: joi.string().min(3).max(30).required(),
});
