import { categoryModel } from "../../database/model/category.model.js";

export const createCategory = async (req, res) => {
  try {
    const { name } = req.body;

    const existCategory = await categoryModel.findOne({
      name,
      isDeleted: false,
    });

    if (existCategory) {
      return res.status(409).json({ msg: "category already exists" });
    }

    const category = await categoryModel.create({ name });

    return res.status(201).json({
      msg: "category created successfully",
      category,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const category = await categoryModel.findById(id);

    if (!category || category.isDeleted) {
      return res.status(404).json({ msg: "category not found" });
    }

    category.name = name;
    await category.save();

    return res.status(200).json({
      msg: "category updated successfully",
      category,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await categoryModel.findById(id);

    if (!category || category.isDeleted) {
      return res.status(404).json({ msg: "category not found" });
    }

    category.isDeleted = true;
    category.deletedAt = Date.now();

    await category.save();

    return res.status(200).json({
      msg: "category deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const getAllCategories = async (req, res) => {
  try {
    const categories = await categoryModel.find({ isDeleted: false });

    return res.status(200).json({
      msg: "categories showed successfully",
      categories,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};
