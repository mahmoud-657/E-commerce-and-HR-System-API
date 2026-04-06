import { staffModel } from "../../database/model/staff.model.js";
import { attendanceModel } from "../../database/model/attendance.model.js";
import { deductionModel } from "../../database/model/deduction.model.js";

const findMonthlyReport = (staff, month) =>
  staff.monthlyReports.find((item) => item.month === month);

const createMonthlyReport = (month, adjustments = 0) => ({
  month,
  totalDaysWorked: 0,
  totalDeductions: 0,
  adjustments,
  finalSalary: 0,
  isPaid: false,
  paidAt: null,
});

const calculateSalary = async (staffId, month) => {
  const staff = await staffModel.findById(staffId);

  if (!staff || staff.isDeleted) {
    return null;
  }

  const attendanceRecords = await attendanceModel.find({
    staff: staffId,
    date: { $regex: `^${month}` },
  });

  const deductions = await deductionModel.find({
    staff: staffId,
    month,
  });

  const {
    totalDaysWorked,
    lateDays,
    absentDays,
    shortHoursDeductions,
  } = attendanceRecords.reduce(
    (totals, record) => {
      const hasFullAttendance = record.checkIn && record.checkOut;
      const isAbsent = record.checkIn && !record.checkOut;

      if (hasFullAttendance) {
        totals.totalDaysWorked += 1;
      }

      if (record.isLate && hasFullAttendance) {
        totals.lateDays += 1;
      }

      if (isAbsent) {
        totals.absentDays += 1;
      }

      totals.shortHoursDeductions += record.deduction || 0;

      return totals;
    },
    {
      totalDaysWorked: 0,
      lateDays: 0,
      absentDays: 0,
      shortHoursDeductions: 0,
    }
  );

  const manualDeductions = deductions.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const baseSalary = staff.dailySalary * totalDaysWorked;
  const lateDeductions = lateDays * staff.dailySalary * 0.1;
  const absentDeductions = absentDays * staff.dailySalary;

  const report = findMonthlyReport(staff, month);
  const adjustments = report?.adjustments || 0;

  const totalDeductions =
    lateDeductions +
    absentDeductions +
    shortHoursDeductions +
    manualDeductions;

  const finalSalary = baseSalary - totalDeductions + adjustments;

  return {
    staff,
    month,
    totalDaysWorked,
    lateDays,
    absentDays,
    baseSalary,
    lateDeductions,
    absentDeductions,
    shortHoursDeductions,
    manualDeductions,
    totalDeductions,
    adjustments,
    finalSalary,
  };
};

export const getSalaryByMonth = async (req, res) => {
  try {
    const { id, month } = req.params;

    const result = await calculateSalary(id, month);

    if (!result) {
      return res.status(404).json({ msg: "staff not found" });
    }

    return res.status(200).json({
      msg: "salary calculated successfully",
      salary: {
        month: result.month,
        dailySalary: result.staff.dailySalary,
        totalDaysWorked: result.totalDaysWorked,
        lateDays: result.lateDays,
        absentDays: result.absentDays,
        baseSalary: result.baseSalary,
        lateDeductions: result.lateDeductions,
        absentDeductions: result.absentDeductions,
        shortHoursDeductions: result.shortHoursDeductions,
        manualDeductions: result.manualDeductions,
        totalDeductions: result.totalDeductions,
        adjustments: result.adjustments,
        finalSalary: result.finalSalary,
      },
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const paySalary = async (req, res) => {
  try {
    const { id, month } = req.params;

    const result = await calculateSalary(id, month);

    if (!result) {
      return res.status(404).json({ msg: "staff not found" });
    }

    const { staff } = result;
    let report = findMonthlyReport(staff, month);

    if (!report) {
      staff.monthlyReports.push(createMonthlyReport(month));
      report = findMonthlyReport(staff, month);
    }

    report.totalDaysWorked = result.totalDaysWorked;
    report.totalDeductions = result.totalDeductions;
    report.finalSalary = result.finalSalary;
    report.adjustments = result.adjustments;
    report.isPaid = true;
    report.paidAt = new Date();

    await staff.save();

    return res.status(200).json({
      msg: "salary marked as paid successfully",
      monthlyReports: staff.monthlyReports,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};

export const adjustSalary = async (req, res) => {
  try {
    const { id, month } = req.params;
    const { adjustment } = req.body;

    const staff = await staffModel.findById(id);

    if (!staff || staff.isDeleted) {
      return res.status(404).json({ msg: "staff not found" });
    }

    let report = findMonthlyReport(staff, month);

    if (!report) {
      staff.monthlyReports.push(createMonthlyReport(month, adjustment));
    } else {
      report.adjustments = (report.adjustments || 0) + adjustment;
    }

    await staff.save();

    return res.status(200).json({
      msg: "salary adjusted successfully",
      monthlyReports: staff.monthlyReports,
    });
  } catch (error) {
    return res.status(500).json({ msg: error.message });
  }
};