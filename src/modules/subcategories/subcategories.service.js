import { subcategoryModel } from "../../database/model/subcategory.model.js";
import { categoryModel } from "../../database/model/category.model.js";

export const createSubcategory = async (req, res) => {
  try {
    const { name, category } = req.body;

    const categoryExists = await categoryModel.findById(category);

    if (!categoryExists || categoryExists.isDeleted) {
      return res.status(404).json({ msg: "category not found" });
    }

    const existSubcategory = await subcategoryModel.findOne({
      name,
      category,
      isDeleted: false,
    });

    if (existSubcategory) {
      return res.status(409).json({ msg: "subcategory already exists" });
    }

    const subcategory = await subcategoryModel.create({
      name,
      category,
    });

    return res.status(201).json({
      msg: "subcategory created successfully",
      subcategory,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const updateSubcategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const subcategory = await subcategoryModel.findById(id);

    if (!subcategory || subcategory.isDeleted) {
      return res.status(404).json({ msg: "subcategory not found" });
    }

    subcategory.name = name;
    await subcategory.save();

    return res.status(200).json({
      msg: "subcategory updated successfully",
      subcategory,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const deleteSubcategory = async (req, res) => {
  try {
    const { id } = req.params;

    const subcategory = await subcategoryModel.findById(id);

    if (!subcategory || subcategory.isDeleted) {
      return res.status(404).json({ msg: "subcategory not found" });
    }

    subcategory.isDeleted = true;
    subcategory.deletedAt = Date.now();

    await subcategory.save();

    return res.status(200).json({
      msg: "subcategory deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const getSingleSubcategory = async (req, res) => {
  try {
    const { id } = req.params;

    const subcategory = await subcategoryModel
      .findById(id)
      .populate("category", "name");

    if (!subcategory || subcategory.isDeleted) {
      return res.status(404).json({ msg: "subcategory not found" });
    }

    return res.status(200).json({
      msg: "the subcategory",
      subcategory,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const getSubcategoriesByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    const subcategories = await subcategoryModel.find({
      category: categoryId,
      isDeleted: false,
    });

    return res.status(200).json({
      msg: "the subcategories",
      subcategories,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};
