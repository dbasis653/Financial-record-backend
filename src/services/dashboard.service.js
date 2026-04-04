import prisma from "../db/prisma.js";
import { ROLES } from "../constants/roles.js";
import { RECORD_TYPES } from "../constants/recordTypes.js";
import { DASHBOARD_MONTHS_RANGE, RECENT_ACTIVITY_LIMIT } from "../constants/dashboard.js";

// Builds a base where clause — excludes soft-deleted records; VIEWERs only see their own.
const buildWhere = ({ userId, role }) => {
  const base = { deletedAt: null };
  return role === ROLES.VIEWER ? { ...base, createdBy: userId } : base;
};

// Returns total income, total expenses, and net balance.
const getSummary = async ({ userId, role }) => {
  const where = buildWhere({ userId, role });

  const [incomeResult, expenseResult] = await Promise.all([
    prisma.financialRecord.aggregate({
      where: { ...where, type: RECORD_TYPES.INCOME },
      _sum: { amount: true },
    }),
    prisma.financialRecord.aggregate({
      where: { ...where, type: RECORD_TYPES.EXPENSE },
      _sum: { amount: true },
    }),
  ]);

  const totalIncome = incomeResult._sum.amount || 0;
  const totalExpenses = expenseResult._sum.amount || 0;
  const netBalance = totalIncome - totalExpenses;

  return { totalIncome, totalExpenses, netBalance };
};

// Returns total amount grouped by category.
const getCategoryTotals = async ({ userId, role }) => {
  const where = buildWhere({ userId, role });

  const results = await prisma.financialRecord.groupBy({
    by: ["category", "type"],
    where,
    _sum: { amount: true },
    orderBy: { _sum: { amount: "desc" } },
  });

  return results.map((r) => ({
    category: r.category,
    type: r.type,
    total: r._sum.amount || 0,
  }));
};

// Returns the 10 most recent financial records.
const getRecentActivity = async ({ userId, role }) => {
  const where = buildWhere({ userId, role });

  return await prisma.financialRecord.findMany({
    where,
    orderBy: { date: "desc" },
    take: RECENT_ACTIVITY_LIMIT,
  });
};

// Returns monthly income and expense totals for the last 6 months.
const getMonthlyTrends = async ({ userId, role }) => {
  const where = buildWhere({ userId, role });

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - DASHBOARD_MONTHS_RANGE);

  const records = await prisma.financialRecord.findMany({
    where: { ...where, date: { gte: sixMonthsAgo } },
    select: { amount: true, type: true, date: true },
    orderBy: { date: "asc" },
  });

  // Group records by month and type
  const trends = {};

  records.forEach((record) => {
    const month = record.date.toISOString().slice(0, 7); // "2024-01"

    if (!trends[month]) {
      trends[month] = { month, income: 0, expense: 0 };
    }

    if (record.type === RECORD_TYPES.INCOME) {
      trends[month].income += Number(record.amount);
    } else {
      trends[month].expense += Number(record.amount);
    }
  });

  return Object.values(trends);
};

export const dashboardService = {
  getSummary,
  getCategoryTotals,
  getRecentActivity,
  getMonthlyTrends,
};
