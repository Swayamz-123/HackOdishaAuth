import { ApiError } from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const validateFields = (fields) => {
    return asyncHandler(async (req, res, next) => {
        for (const field of fields) {
            if (!req.body[field] || req.body[field].trim() === "") {
                throw new ApiError(400, `${field} is a required field`);
            }
        }
        next();
    });
};