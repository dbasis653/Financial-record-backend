import { asyncHandler } from "../utils/async-handler.js";
import { ApiResponse } from "../utils/api-response.js";
import { recordService } from "../services/record.service.js";

// Handles POST /records
const createRecord = asyncHandler(async (req, res) => {
  const record = await recordService.createRecord({
    userId: req.user.id,
    data: req.body,
  });

  res.status(201).json(new ApiResponse(201, record, "Record created successfully"));
});

// Handles GET /records — supports ?type, ?category, ?startDate, ?endDate, ?page, ?limit, ?q
const getRecords = asyncHandler(async (req, res) => {
  const { type, category, startDate, endDate, page, limit, q } = req.query;

  const data = await recordService.getRecords({
    userId: req.user.id,
    role: req.user.role,
    filters: { type, category, startDate, endDate, page, limit, q },
  });

  res.status(200).json(new ApiResponse(200, data, "Records fetched successfully"));
});

// Handles PUT /records/:id
const updateRecord = asyncHandler(async (req, res) => {
  const record = await recordService.updateRecord({
    recordId: req.params.id,
    userId: req.user.id,
    role: req.user.role,
    data: req.body,
  });

  res.status(200).json(new ApiResponse(200, record, "Record updated successfully"));
});

// Handles DELETE /records/:id
const deleteRecord = asyncHandler(async (req, res) => {
  await recordService.deleteRecord({ recordId: req.params.id });

  res.status(200).json(new ApiResponse(200, null, "Record deleted successfully"));
});

export const recordController = { createRecord, getRecords, updateRecord, deleteRecord };
