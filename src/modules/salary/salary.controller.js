import express from "express";
import { auth, checkRole } from "../../middleware/auth.js";
import { validate } from "../../utils/validation.js";
import {
  createDeductionValidation,
  updateDeductionValidation,
  adjustSalaryValidation,
} from "../staff/staff.validation.js";
import {
  createDeduction,
  getStaffDeductions,
  updateDeduction,
  deleteDeduction,
} from "../deduction/deduction.service.js";
import { getSalaryByMonth, paySalary, adjustSalary } from "./salary.service.js";

const router = express.Router();

router.post(
  "/:id/deductions",
  auth,
  checkRole("admin"),
  validate(createDeductionValidation),
  createDeduction,
);

router.get("/:id/deductions", auth, checkRole("admin"), getStaffDeductions);

router.put(
  "/:id/deductions/:deductionId",
  auth,
  checkRole("admin"),
  validate(updateDeductionValidation),
  updateDeduction,
);

router.delete(
  "/:id/deductions/:deductionId",
  auth,
  checkRole("admin"),
  deleteDeduction,
);

router.get("/:id/salary/:month", auth, checkRole("admin"), getSalaryByMonth);

router.post("/:id/salary/:month/pay", auth, checkRole("admin"), paySalary);

router.put(
  "/:id/salary/:month/adjust",
  auth,
  checkRole("admin"),
  validate(adjustSalaryValidation),
  adjustSalary,
);

export default router;
