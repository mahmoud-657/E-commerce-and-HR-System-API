import Joi from "joi";

export const updateProfileValidation = Joi.object({
  name: Joi.string().min(3).max(30),
  phone: Joi.string().pattern(/^01[0125]\d{8}$/),
  avatar: Joi.string(),
});
