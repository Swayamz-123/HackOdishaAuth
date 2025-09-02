import bcrypt from "bcryptjs";
import { OTP } from "../models/OTP.js";
import { ApiError } from "../utils/ApiError.js";
import transporter from "../config/mailer.js"; // Import the transporter

const sendOTPVerificationEmail = async ({ email, _id }) => {
    try {
        const otp = `${Math.floor(1000 + Math.random() * 9000)}`;

        const salt = await bcrypt.genSalt(10);
        const hashedOtp = await bcrypt.hash(otp, salt);

        const newOTP = await OTP.create({
            email: email,
            otp: hashedOtp,
        });

        const mailOptions = {
            from: process.env.GMAIL_USER,
            to: email,
            subject: "Verify your Email with OTP",
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; padding: 20px;">
                    <h2 style="text-align: center; color: #333;">Email Verification</h2>
                    <p style="font-size: 16px;">Hello there,</p>
                    <p style="font-size: 16px;">Thank you for registering. Please use the following One-Time Password (OTP) to verify your email address:</p>
                    <h1 style="text-align: center; color: #007bff; font-size: 36px; margin: 20px 0;">${otp}</h1>
                    <p style="font-size: 14px; text-align: center; color: #777;">This OTP is valid for 10 minutes.</p>
                </div>
            `,
        };

        await transporter.sendMail(mailOptions);

        return {
            status: "Success",
            message: "Verification OTP email sent successfully.",
            data: {
                userId: _id,
                email: email,
            },
        };
    } catch (error) {
        throw new ApiError(500, "Failed to send OTP email.");
    }
};

export { sendOTPVerificationEmail };