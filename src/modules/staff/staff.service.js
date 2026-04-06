import { staffModel } from "../../database/model/staff.model.js";
import { userModel } from "../../database/model/user.model.js";

export const createStaff = async (req, res) => {
  try {
    const { user, dailySalary, joinDate, department } = req.body;

    const existingUser = await userModel.findById(user);

    if (!existingUser || existingUser.isDeleted) {
      return res.status(404).json({ msg: "user not found" });
    }

    const existingStaff = await staffModel.findOne({
      user,
      isDeleted: false,
    });

    if (existingStaff) {
      return res.status(409).json({ msg: "staff already exists" });
    }

    existingUser.role = "staff";
    await existingUser.save();

    const staff = await staffModel.create({
      user,
      dailySalary,
      joinDate,
      department,
      isActive: true,
    });

    return res.status(201).json({
      msg: "staff created successfully",
      staff,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const getAllStaff = async (req, res) => {
  try {
    const staff = await staffModel
      .find({ isDeleted: false })
      .populate("user", "name email role");

    return res.status(200).json({
      msg: "all staff",
      staff,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const getSingleStaff = async (req, res) => {
  try {
    const { id } = req.params;

    const staff = await staffModel
      .findById(id)
      .populate("user", "name email role");

    if (!staff || staff.isDeleted) {
      return res.status(404).json({ msg: "staff not found" });
    }

    return res.status(200).json({
      msg: "the staff",
      staff,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const updateStaff = async (req, res) => {
  try {
    const { id } = req.params;
    const { dailySalary, joinDate, department, isActive } = req.body;

    const staff = await staffModel.findById(id);

    if (!staff || staff.isDeleted) {
      return res.status(404).json({ msg: "staff not found" });
    }

    if (dailySalary !== undefined) {
      staff.dailySalary = dailySalary;
    }

    if (joinDate !== undefined) {
      staff.joinDate = joinDate;
    }

    if (department !== undefined) {
      staff.department = department;
    }

    if (isActive !== undefined) {
      staff.isActive = isActive;
    }

    await staff.save();

    return res.status(200).json({
      msg: "staff updated successfully",
      staff,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const deleteStaff = async (req, res) => {
  try {
    const { id } = req.params;

    const staff = await staffModel.findById(id);

    if (!staff || staff.isDeleted) {
      return res.status(404).json({ msg: "staff not found" });
    }

    staff.isDeleted = true;
    staff.deletedAt = Date.now();
    staff.isActive = false;

    await staff.save();

    return res.status(200).json({
      msg: "staff deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};
