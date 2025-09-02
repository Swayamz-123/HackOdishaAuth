import { Router } from "express";
import {
    getProfile,
    updateProfile,
    deleteAccount,
} from "../controllers/userController.js";
import { verifyJWT } from "../middleware/authMiddleware.js";
import { validateFields } from "../middleware/validationMiddleware.js";

const router = Router();

// All routes here will be protected by the verifyJWT middleware
router.use(verifyJWT);

router.get("/profile", getProfile);
router.put("/update-profile", validateFields(["email"]), updateProfile);
router.delete("/delete-account", deleteAccount);

export default router;