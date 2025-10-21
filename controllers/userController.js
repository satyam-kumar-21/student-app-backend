import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

// Generate JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

// Register
export const registerUser = async(req, res) => {
    try {
        const { name, mobile, password } = req.body;

        if (!name || !mobile || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const existingUser = await User.findOne({ mobile });
        if (existingUser) {
            return res.status(400).json({ message: "Mobile number already registered" });
        }

        const user = await User.create({ name, mobile, password });

        res.status(201).json({
            _id: user._id,
            name: user.name,
            mobile: user.mobile,
            token: generateToken(user._id),
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Login
export const loginUser = async(req, res) => {
    try {
        const { mobile, password } = req.body;

        const user = await User.findOne({ mobile });
        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                name: user.name,
                mobile: user.mobile,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: "Invalid mobile number or password" });
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Get logged-in user
export const getMe = async(req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        if (!user) return res.status(404).json({ message: "User not found" });
        res.status(200).json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Update user (name and mobile)
export const updateUser = async(req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        const { name, mobile } = req.body;
        if (!name || !mobile) {
            return res.status(400).json({ message: "Name and mobile are required" });
        }

        // Check if the new mobile number is already used by someone else
        if (mobile !== user.mobile) {
            const mobileExists = await User.findOne({ mobile });
            if (mobileExists) {
                return res.status(400).json({ message: "Mobile number already in use" });
            }
        }

        user.name = name;
        user.mobile = mobile;

        const updatedUser = await user.save();

        res.status(200).json({
            _id: updatedUser._id,
            name: updatedUser.name,
            mobile: updatedUser.mobile,
            token: generateToken(updatedUser._id),
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};