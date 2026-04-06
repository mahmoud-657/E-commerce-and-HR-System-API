import Joi from "joi";

export const createStaffValidation = Joi.object({
  user: Joi.string().required(),
  dailySalary: Joi.number().min(0).required(),
  joinDate: Joi.date().required(),
  department: Joi.string().min(2).max(100).required(),
});

export const updateStaffValidation = Joi.object({
  dailySalary: Joi.number().min(0),
  joinDate: Joi.date(),
  department: Joi.string().min(2).max(100),
  isActive: Joi.boolean(),
});

export const createDeductionValidation = Joi.object({
  month: Joi.string().required(),
  amount: Joi.number().min(0).required(),
  reason: Joi.string().min(2).required(),
});

export const updateDeductionValidation = Joi.object({
  month: Joi.string(),
  amount: Joi.number().min(0),
  reason: Joi.string().min(2),
});

export const adjustSalaryValidation = Joi.object({
  adjustment: Joi.number().required(),
});
