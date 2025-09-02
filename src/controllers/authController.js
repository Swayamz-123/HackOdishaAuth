import { User } from "../models/User.js";
import { OTP } from "../models/OTP.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { sendOTPVerificationEmail } from "../services/emailService.js";
import { generateAccessAndRefreshToken } from "../services/authService.js";
import { getGoogleOAuthTokens, getGoogleUserProfile } from "../services/googleService.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Common options for securing cookies
const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
};

// Logs in or registers a user with email and password, then sends an OTP
export const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        throw new ApiError(400, "Email and password are required");
    }

    let user = await User.findOne({ email });

    // If user does not exist, create a new one
    if (!user) {
        user = await User.create({
            email,
            password,
        });
        await sendOTPVerificationEmail({ email: user.email, _id: user._id });
        return res.status(201).json(
            new ApiResponse(
                201,
                null,
                "New user registered. An OTP has been sent to your email for verification."
            )
        );
    }
    
    // If user exists, validate password
    const isPasswordValid = await user.isPasswordCorrect(password);
    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid user credentials");
    }

    // Send OTP for an existing user to verify login
    await sendOTPVerificationEmail({ email: user.email, _id: user._id });
    return res.status(200).json(
        new ApiResponse(
            200,
            null,
            "OTP has been sent to your email for login verification."
        )
    );
});

// Verifies the OTP and logs in the user
export const verifyOTP = asyncHandler(async (req, res) => {
    const { email, otp } = req.body;
    if (!email || !otp) {
        throw new ApiError(400, "Email and OTP are required");
    }
    const user = await User.findOne({ email });
    if (!user) {
        throw new ApiError(404, "User not found");
    }
    const otpRecord = await OTP.findOne({ email }).sort({ createdAt: -1 });
    if (!otpRecord) {
        throw new ApiError(400, "Invalid or expired OTP");
    }
    const isMatch = await bcrypt.compare(otp, otpRecord.otp);
    if (!isMatch) {
        throw new ApiError(400, "Invalid OTP");
    }
    // Update isVerified flag if user is new
    if (!user.isVerified) {
        user.isVerified = true;
        await user.save({ validateBeforeSave: false });
    }
    await OTP.deleteOne({ _id: otpRecord._id });
    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id);
    return res
        .status(200)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .json(
            new ApiResponse(
                200,
                { user, accessToken },
                "Login successful."
            )
        );
});

// Logs out a user by clearing their refresh token
export const logoutUser = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(req.user._id, {
        $unset: { refreshToken: 1 },
    }, { new: true });
    return res
        .status(200)
        .clearCookie("refreshToken", cookieOptions)
        .json(
            new ApiResponse(
                200, 
                null, 
                "User logged out successfully"
            )
        );
});

// Refreshes the access token using the refresh token
export const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies.refreshToken;
    if (!incomingRefreshToken) {
        throw new ApiError(401, "Unauthorized request: refresh token is missing");
    }
    const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET);
    const user = await User.findById(decodedToken?._id);
    if (!user || incomingRefreshToken !== user.refreshToken) {
        throw new ApiError(401, "Invalid or expired refresh token");
    }
    const { accessToken, refreshToken: newRefreshToken } = await generateAccessAndRefreshToken(user._id);
    return res
        .status(200)
        .cookie("refreshToken", newRefreshToken, cookieOptions)
        .json(
            new ApiResponse(
                200, 
                { accessToken }, 
                "Access token refreshed successfully"
            )
        );
});

// Sends a password reset OTP to the user's email
export const forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;
    if (!email) {
        throw new ApiError(400, "Email is required");
    }
    const user = await User.findOne({ email });
    if (!user) {
        throw new ApiError(404, "User not found");
    }
    await sendOTPVerificationEmail({ email: user.email, _id: user._id });
    return res.status(200).json(
        new ApiResponse(
            200, 
            null, 
            "A password reset OTP has been sent to your email."
        )
    );
});

// Resets the user's password using the OTP
export const resetPassword = asyncHandler(async (req, res) => {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
        throw new ApiError(400, "All fields are required");
    }
    const user = await User.findOne({ email });
    if (!user) {
        throw new ApiError(404, "User not found");
    }
    const otpRecord = await OTP.findOne({ email }).sort({ createdAt: -1 });
    if (!otpRecord) {
        throw new ApiError(400, "Invalid or expired OTP");
    }
    const isMatch = await bcrypt.compare(otp, otpRecord.otp);
    if (!isMatch) {
        throw new ApiError(400, "Invalid OTP");
    }
    user.password = newPassword;
    await user.save({ validateBeforeSave: true });
    await OTP.deleteOne({ _id: otpRecord._id });
    return res.status(200).json(
        new ApiResponse(
            200, 
            null, 
            "Password reset successfully."
        )
    );
});

// Handles Google OAuth callback and logs in/registers user
export const googleOAuthHandler = asyncHandler(async (req, res) => {
    const { code } = req.query;
    if (!code) {
        throw new ApiError(400, "Authorization code is missing");
    }
    const { id_token, access_token } = await getGoogleOAuthTokens(code);
    const googleUser = await getGoogleUserProfile(id_token, access_token);
    let user = await User.findOne({ email: googleUser.email });
    if (!user) {
        user = await User.create({
            email: googleUser.email,
            isVerified: true,
        });
    }
    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id);
    return res
        .status(200)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .json(
            new ApiResponse(
                200, 
                { user, accessToken }, 
                "User logged in with Google successfully."
            )
        );
});