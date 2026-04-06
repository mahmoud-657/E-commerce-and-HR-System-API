import { userModel } from "../../database/model/user.model.js";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { newToken } from "../../middleware/auth.js";
import { sendEmail } from "../../common/email/sendEmail.js";

export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existUser = await userModel.findOne({ email });
    if (existUser) {
      return res.status(409).json({ msg: "email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const verificationToken = crypto.randomBytes(32).toString("hex");

    const newUser = await userModel.create({
      name,
      email,
      password: hashedPassword,
      verificationToken,
      isVerified: false,
    });

    const verifyLink = `${process.env.BASE_URL}/api/v1/auth/verify-email/${verificationToken}`;

    await sendEmail({
      to: newUser.email,
      subject: "Verify your email",
      text: `Welcome ${newUser.name}\nVerify your email from here:\n${verifyLink}`,
    });

    return res.status(201).json({
      msg: "user created successfully, please verify your email",
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    const user = await userModel.findOne({ verificationToken: token });
    if (!user) {
      return res.status(400).json({ msg: "invalid token" });
    }

    user.isVerified = true;
    user.verificationToken = null;
    await user.save();

    return res.status(200).json({ msg: "email verified successfully" });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email }).select("+password");
    if (!user) {
      return res.status(404).json({ msg: "email not found" });
    }

    if (!user.isVerified) {
      return res.status(400).json({ msg: "please verify your email first" });
    }

    if (user.isDeleted) {
      return res.status(400).json({ msg: "account deleted" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ msg: "invalid email or password" });
    }

    const { token } = newToken(user);

    return res.status(200).json({
      msg: "login successfully",
      token,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const resendVerification = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).json({ msg: "user not found" });
    }

    if (user.isVerified) {
      return res.status(400).json({ msg: "email already verified" });
    }

    const verificationToken = crypto.randomBytes(32).toString("hex");
    user.verificationToken = verificationToken;
    await user.save();

    const verifyLink = `${process.env.BASE_URL}/api/v1/auth/verify-email/${verificationToken}`;

    await sendEmail({
      to: user.email,
      subject: "Resend verification email",
      text: `Verify your email from here:\n${verifyLink}`,
    });

    return res.status(200).json({ msg: "verification email sent again" });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).json({ msg: "user not found" });
    }

    const resetPasswordToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = resetPasswordToken;
    user.resetPasswordExpires = Date.now() + 10 * 60 * 1000;
    await user.save();

    const resetLink = `${process.env.BASE_URL}/api/v1/auth/reset-password/${resetPasswordToken}`;

    await sendEmail({
      to: user.email,
      subject: "Reset password",
      text: `Reset your password from here:\n${resetLink}`,
    });

    return res.status(200).json({ msg: "reset password email sent" });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const user = await userModel
      .findOne({
        resetPasswordToken: token,
        resetPasswordExpires: { $gt: Date.now() },
      })
      .select("+password");

    if (!user) {
      return res.status(400).json({ msg: "invalid or expired token" });
    }

    user.password = await bcrypt.hash(password, 12);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    return res.status(200).json({ msg: "password reset successfully" });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};
