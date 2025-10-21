import express from "express";
import { registerUser, loginUser, getMe, updateUser } from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getMe);

// Update user profile (name and mobile)
router.put("/update", protect, updateUser);

export default router;