import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { User } from "../models/User.js";

// Get the authenticated user's profile
export const getProfile = asyncHandler(async (req, res) => {
    // The user object is populated by the auth middleware
    const user = req.user;

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, user, "User profile fetched successfully"));
});

// Update the authenticated user's profile details
export const updateProfile = asyncHandler(async (req, res) => {
    const { email } = req.body;
    const userId = req.user._id;

    if (!email) {
        throw new ApiError(400, "Email is required to update profile");
    }

    const updatedUser = await User.findByIdAndUpdate(
        userId,
        {
            $set: {
                email,
            },
        },
        { new: true }
    ).select("-password -refreshToken");

    if (!updatedUser) {
        throw new ApiError(500, "Failed to update profile");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, updatedUser, "Profile updated successfully"));
});

// Delete the authenticated user's account
export const deleteAccount = asyncHandler(async (req, res) => {
    const userId = req.user._id;

    const deletedUser = await User.findByIdAndDelete(userId);

    if (!deletedUser) {
        throw new ApiError(404, "User not found");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, null, "Account deleted successfully"));
});