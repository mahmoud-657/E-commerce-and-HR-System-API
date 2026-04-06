import { attendanceModel } from "../../database/model/attendance.model.js";
import { staffModel } from "../../database/model/staff.model.js";

export const checkIn = async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];

    const staff = await staffModel.findOne({
      user: req.user.id,
      isDeleted: false,
      isActive: true,
    });

    if (!staff) {
      return res.status(404).json({ msg: "staff not found" });
    }

    const attendanceExists = await attendanceModel.findOne({
      staff: staff._id,
      date: today,
    });

    if (attendanceExists) {
      return res.status(400).json({ msg: "already checked in today" });
    }

    const now = new Date();

    const lateTime = new Date();
    lateTime.setHours(9, 0, 0, 0);

    const attendance = await attendanceModel.create({
      staff: staff._id,
      date: today,
      checkIn: now,
      isLate: now > lateTime,
    });

    return res.status(200).json({
      msg: "check-in recorded successfully",
      attendance,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const checkOut = async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];

    const staff = await staffModel.findOne({
      user: req.user.id,
      isDeleted: false,
      isActive: true,
    });

    if (!staff) {
      return res.status(404).json({ msg: "staff not found" });
    }

    const attendance = await attendanceModel.findOne({
      staff: staff._id,
      date: today,
    });

    if (!attendance) {
      return res.status(404).json({ msg: "no check-in found today" });
    }

    if (attendance.checkOut) {
      return res.status(400).json({ msg: "already checked out today" });
    }

    attendance.checkOut = new Date();

    const diff =
      new Date(attendance.checkOut).getTime() -
      new Date(attendance.checkIn).getTime();

    const workingHours = diff / (1000 * 60 * 60);

    attendance.workingHours = Number(workingHours.toFixed(2));

    if (attendance.workingHours < 8) {
      const missingHours = 8 - attendance.workingHours;
      attendance.deduction = Number(
        ((missingHours / 8) * staff.dailySalary).toFixed(2)
      );
    }

    await attendance.save();

    return res.status(200).json({
      msg: "check-out recorded successfully",
      attendance,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};