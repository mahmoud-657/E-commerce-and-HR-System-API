import mongoose from "mongoose";

const staffSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    dailySalary: {
      type: Number,
      required: true,
      min: 0,
    },
    joinDate: {
      type: Date,
      required: true,
    },
    department: {
      type: String,
      required: true,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    monthlyReports: [
      {
        month: {
          type: String,
          required: true,
        },
        totalDaysWorked: {
          type: Number,
          default: 0,
        },
        totalDeductions: {
          type: Number,
          default: 0,
        },
        adjustments: {
          type: Number,
          default: 0,
        },
        finalSalary: {
          type: Number,
          default: 0,
        },
        isPaid: {
          type: Boolean,
          default: false,
        },
        paidAt: {
          type: Date,
          default: null,
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);

export const staffModel = mongoose.model("Staff", staffSchema);
