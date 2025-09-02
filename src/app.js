import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { ApiError } from "./utils/ApiError.js";

const app = express();

// Middleware configuration
app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use(cookieParser());

// Import routers
import authRouter from "./routes/authRoutes.js";
import userRouter from "./routes/userRoutes.js";

// Use routers
app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);

// Global error handling middleware
app.use((err, req, res, next) => {
    if (err instanceof ApiError) {
        res.status(err.statusCode).json({
            success: err.success,
            message: err.message,
            errors: err.errors,
        });
    } else {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "An unexpected error occurred",
            errors: [],
        });
    }
});

export default app;