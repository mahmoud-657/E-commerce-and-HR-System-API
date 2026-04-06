import mongoose from "mongoose";

const salarySchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    baseSalary: {
      type: Number,
      required: true,
    },
    absentDays: {
      type: Number,
      default: 0,
    },
    lateDays: {
      type: Number,
      default: 0,
    },
    finalSalary: {
      type: Number,
      default: 0,
    },
    month: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export const salaryModel = mongoose.model("Salary", salarySchema);
