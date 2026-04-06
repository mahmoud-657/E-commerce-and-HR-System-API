import { staffModel } from "../../database/model/staff.model.js";
import { deductionModel } from "../../database/model/deduction.model.js";

export const createDeduction = async (req, res) => {
  try {
    const { id } = req.params;
    const { month, amount, reason } = req.body;

    const staff = await staffModel.findById(id);

    if (!staff || staff.isDeleted) {
      return res.status(404).json({ msg: "staff not found" });
    }

    const deduction = await deductionModel.create({
      staff: id,
      month,
      amount,
      reason,
    });

    return res.status(201).json({
      msg: "deduction added successfully",
      deduction,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const getStaffDeductions = async (req, res) => {
  try {
    const { id } = req.params;

    const staff = await staffModel.findById(id);

    if (!staff || staff.isDeleted) {
      return res.status(404).json({ msg: "staff not found" });
    }

    const deductions = await deductionModel.find({ staff: id });

    return res.status(200).json({
      msg: "all deductions",
      deductions,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const updateDeduction = async (req, res) => {
  try {
    const { id, deductionId } = req.params;
    const { month, amount, reason } = req.body;

    const staff = await staffModel.findById(id);

    if (!staff || staff.isDeleted) {
      return res.status(404).json({ msg: "staff not found" });
    }

    const deduction = await deductionModel.findById(deductionId);

    if (!deduction) {
      return res.status(404).json({ msg: "deduction not found" });
    }

    if (month !== undefined) deduction.month = month;
    if (amount !== undefined) deduction.amount = amount;
    if (reason !== undefined) deduction.reason = reason;

    await deduction.save();

    return res.status(200).json({
      msg: "deduction updated successfully",
      deduction,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const deleteDeduction = async (req, res) => {
  try {
    const { id, deductionId } = req.params;

    const staff = await staffModel.findById(id);

    if (!staff || staff.isDeleted) {
      return res.status(404).json({ msg: "staff not found" });
    }

    const deduction = await deductionModel.findById(deductionId);

    if (!deduction) {
      return res.status(404).json({ msg: "deduction not found" });
    }

    await deductionModel.findByIdAndDelete(deductionId);

    return res.status(200).json({
      msg: "deduction deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};
