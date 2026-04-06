import { productModel } from "../../database/model/product.model.js";
import { categoryModel } from "../../database/model/category.model.js";
import { subcategoryModel } from "../../database/model/subcategory.model.js";

export const createProduct = async (req, res) => {
  try {
    const { name, description, price, stock, category, subcategory } = req.body;

    const categoryExists = await categoryModel.findById(category);
    if (!categoryExists || categoryExists.isDeleted) {
      return res.status(404).json({ msg: "category not found" });
    }

    const subcategoryExists = await subcategoryModel.findById(subcategory);
    if (!subcategoryExists || subcategoryExists.isDeleted) {
      return res.status(404).json({ msg: "subcategory not found" });
    }

    const images = req.files ? req.files.map((file) => file.path) : [];

    const product = await productModel.create({
      name,
      description,
      price,
      stock,
      category,
      subcategory,
      images,
      isDeleted: stock === 0,
      autoDeletedAt: stock === 0 ? Date.now() : null,
    });

    return res.status(201).json({
      msg: "product created successfully",
      product,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, stock, category, subcategory } = req.body;

    const product = await productModel.findById(id);

    if (!product || product.isDeleted) {
      return res.status(404).json({ msg: "product not found" });
    }

    if (category) {
      const categoryExists = await categoryModel.findById(category);
      if (!categoryExists || categoryExists.isDeleted) {
        return res.status(404).json({ msg: "category not found" });
      }
      product.category = category;
    }

    if (subcategory) {
      const subcategoryExists = await subcategoryModel.findById(subcategory);
      if (!subcategoryExists || subcategoryExists.isDeleted) {
        return res.status(404).json({ msg: "subcategory not found" });
      }
      product.subcategory = subcategory;
    }

    if (name !== undefined) {
      product.name = name;
    }

    if (description !== undefined) {
      product.description = description;
    }

    if (price !== undefined) {
      product.price = price;
    }

    if (stock !== undefined) {
      product.stock = stock;

      if (stock === 0) {
        product.isDeleted = true;
        product.autoDeletedAt = Date.now();
      }
    }

    if (req.files && req.files.length > 0) {
      product.images = req.files.map((file) => file.path);
    }

    await product.save();

    return res.status(200).json({
      msg: "product updated successfully",
      product,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await productModel.findById(id);

    if (!product || product.isDeleted) {
      return res.status(404).json({ msg: "product not found" });
    }

    product.isDeleted = true;
    product.deletedAt = Date.now();

    await product.save();

    return res.status(200).json({
      msg: "product deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { stock } = req.body;

    const product = await productModel.findById(id);

    if (!product) {
      return res.status(404).json({ msg: "product not found" });
    }

    product.stock = stock;

    if (stock === 0) {
      product.isDeleted = true;
      product.autoDeleteAt = Date.now();
    } else {
      product.isDeleted = false;
      product.autoDeleteAt = null;
    }

    await product.save();

    return res.status(200).json({
      msg: "stock updated successfully",
      product,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const getAllProducts = async (req, res) => {
  try {
    let { page = 1, limit = 10, minPrice, maxPrice, sort } = req.query;

    page = Number(page);
    limit = Number(limit);

    const filter = { isDeleted: false };

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) {
        filter.price.$gte = Number(minPrice);
      }
      if (maxPrice) {
        filter.price.$lte = Number(maxPrice);
      }
    }

    let sortOption = {};

    if (sort === "price_asc") {
      sortOption.price = 1;
    } else if (sort === "price_desc") {
      sortOption.price = -1;
    } else if (sort === "name") {
      sortOption.name = 1;
    } else if (sort === "createdAt") {
      sortOption.createdAt = -1;
    }

    const products = await productModel
      .find(filter)
      .populate("category", "name")
      .populate("subcategory", "name")
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(limit);

    return res.status(200).json({
      msg: "all products",
      page,
      limit,
      products,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const getSingleProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await productModel
      .findById(id)
      .populate("category", "name")
      .populate("subcategory", "name");

    if (!product || product.isDeleted) {
      return res.status(404).json({ msg: "product not found" });
    }

    return res.status(200).json({
      msg: "the product",
      product,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const getProductsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    const products = await productModel.find({
      category: categoryId,
      isDeleted: false,
    });

    return res.status(200).json({
      msg: "the products",
      products,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const getProductsBySubcategory = async (req, res) => {
  try {
    const { subcategoryId } = req.params;

    const products = await productModel.find({
      subcategory: subcategoryId,
      isDeleted: false,
    });

    return res.status(200).json({
      msg: "the products",
      products,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};
