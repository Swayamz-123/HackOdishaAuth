import { Router } from "express";
import {
    loginUser,
    verifyOTP,
    forgotPassword,
    resetPassword,
    logoutUser,
    googleOAuthHandler,
    refreshAccessToken,
} from "../controllers/authController.js";
import { validateFields } from "../middleware/validationMiddleware.js";
import { verifyJWT } from "../middleware/authMiddleware.js";

const router = Router();

// Public routes
router.post("/login", validateFields(["email", "password"]), loginUser);
router.post("/verify-otp", validateFields(["email", "otp"]), verifyOTP);
router.post("/forgot-password", validateFields(["email"]), forgotPassword);
router.post("/reset-password", validateFields(["email", "otp", "newPassword"]), resetPassword);

// Google OAuth routes
router.get("/google", (req, res) => {
    const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    googleAuthUrl.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID);
    googleAuthUrl.searchParams.set("redirect_uri", process.env.GOOGLE_OAUTH_REDIRECT_URI);
    googleAuthUrl.searchParams.set("response_type", "code");
    googleAuthUrl.searchParams.set("scope", "profile email");
    res.redirect(googleAuthUrl.toString());
});
router.get("/google/callback", googleOAuthHandler);

// Secured routes
router.post("/logout", verifyJWT, logoutUser);
router.post("/refresh-token", refreshAccessToken);

export default router;