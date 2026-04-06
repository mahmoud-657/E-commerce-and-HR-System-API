import { userModel } from "../../database/model/user.model.js";

export const getProfile = async (req, res) => {
  try {
    const user = await userModel.findOne({
      _id: req.user.id,
      isDeleted: false,
    });
    if (!user) {
      return res.status(404).json({ msg: "user not found" });
    }
    return res.status(200).json({ msg: "welcome to your profile", user });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { name, phone, avatar } = req.body;
    const user = await userModel.findOneAndUpdate(
      {
        _id: req.user.id,
        isDeleted: false,
      },
      { name, phone, avatar },
      { returnDocument: "after" },
    );
    if (!user) {
      return res.status(404).json({ msg: "user not found" });
    }
    return res.status(200).json({ msg: "profile updated successfully", user });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const deleteProfile = async (req, res) => {
  try {
    const user = await userModel.findOneAndDelete(
      { _id: req.user.id, isDeleted: false },
      { isDeleted: true, deletedAt: Date.now() },
      { returnDocument: "after" },
    );
    if (!user) {
      return res.status(404).json({ msg: "user not found" });
    }
    return res.status(200).json({ msg: "profile deleted successfully" });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ msg: "upload your avatar image" });
    }
    const user = await userModel.findOneAndUpdate(
      { _id: req.user.id, isDeleted: false },
      { avatar: req.file.path },
      { returnDocument: "after" },
    );
    if (!user) {
      return res.status(404).json({ msg: "user not found" });
    }
    return res.status(200).json({
      msg: "avatar uploaded successfully",
      avatar: user.avatar,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};
