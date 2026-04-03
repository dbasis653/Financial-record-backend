import prisma from "../db/prisma.js";
import { ApiError } from "../utils/api-error.js";
import { DEFAULT_PAGE, DEFAULT_LIMIT } from "../constants/pagination.js";

// Creates a new financial record linked to the logged-in user.
const createRecord = async ({ userId, data }) => {
  const record = await prisma.financialRecord.create({
    data: {
      amount: data.amount,
      type: data.type,
      category: data.category,
      date: new Date(data.date),
      description: data.description || null,
      createdBy: userId,
    },
  });

  return record;
};

// Returns paginated financial records. ADMINs and ANALYSTs see all records; VIEWERs see only their own.
// Supports optional filtering by type, category, startDate, endDate, page, and limit.
const getRecords = async ({ userId, role, filters }) => {
  const {
    type,
    category,
    startDate,
    endDate,
    page = DEFAULT_PAGE,
    limit = DEFAULT_LIMIT,
  } = filters;
  const skip = (page - 1) * limit;

  const where = { deletedAt: null };

  // 1. VIEWERs can only see their own records
  if (role === "VIEWER") where.createdBy = userId;

  // 2. Apply optional filters
  if (type) where.type = type;
  if (category) where.category = { contains: category, mode: "insensitive" };
  if (startDate || endDate) {
    where.date = {};
    if (startDate) where.date.gte = new Date(startDate);
    if (endDate) where.date.lte = new Date(endDate);
  }

  // 3. Fetch paginated records and total count
  const records = await prisma.financialRecord.findMany({
    where,
    orderBy: { date: "desc" },
    take: Number(limit),
    skip: Number(skip),
  });

  const total = await prisma.financialRecord.count({ where });

  return {
    records,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
  };
};

// Updates a financial record. ANALYSTs can only update their own records; ADMINs can update any.
const updateRecord = async ({ recordId, userId, role, data }) => {
  // 1. Check record exists
  const record = await prisma.financialRecord.findUnique({
    where: { id: recordId },
  });

  if (!record || record.deletedAt !== null) {
    throw new ApiError(404, "Record not found");
  }

  // 2. ANALYSTs can only update their own records
  if (role === "ANALYST" && record.createdBy !== userId) {
    throw new ApiError(403, "You can only update your own records");
  }

  const updated = await prisma.financialRecord.update({
    where: { id: recordId },
    data: {
      ...(data.amount !== undefined && { amount: data.amount }),
      ...(data.type !== undefined && { type: data.type }),
      ...(data.category !== undefined && { category: data.category }),
      ...(data.date !== undefined && { date: new Date(data.date) }),
      ...(data.description !== undefined && { description: data.description }),
    },
  });

  return updated;
};

// Deletes a financial record. Only ADMINs can delete (enforced at route level too).
const deleteRecord = async ({ recordId }) => {
  const record = await prisma.financialRecord.findUnique({
    where: { id: recordId },
  });

  if (!record) {
    throw new ApiError(404, "Record not found");
  }

  await prisma.financialRecord.update({
    where: { id: recordId },
    data: { deletedAt: new Date() },
  });
};

export const recordService = {
  createRecord,
  getRecords,
  updateRecord,
  deleteRecord,
};
