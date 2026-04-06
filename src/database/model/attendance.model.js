import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
  {
    staff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Staff",
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    checkIn: {
      type: Date,
      default: null,
    },
    checkOut: {
      type: Date,
      default: null,
    },
    workingHours: {
      type: Number,
      default: 0,
    },
    isLate: {
      type: Boolean,
      default: false,
    },
    // isAbsent: {
    //   type: Boolean,
    //   default: false,
    // },
    // shortHoursDeduction: {
    //   type: Number,
    //   default: 0,
    // },
  },
  {
    timestamps: true,
  },
);

export const attendanceModel = mongoose.model("Attendance", attendanceSchema);
