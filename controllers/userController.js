import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

// Generate JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

// Register
export const registerUser = async(req, res) => {
    try {
        const { name, email, mobile, password } = req.body;

        if (!name || (!email && !mobile) || !password) {
            return res.status(400).json({ message: "Name, password and email or mobile are required" });
        }

        // Check if email or mobile already exists
        if (email) {
            const existingEmail = await User.findOne({ email });
            if (existingEmail) return res.status(400).json({ message: "Email already registered" });
        }

        if (mobile) {
            const existingMobile = await User.findOne({ mobile });
            if (existingMobile) return res.status(400).json({ message: "Mobile number already registered" });
        }

        const user = await User.create({ name, email, mobile, password });

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            mobile: user.mobile,
            token: generateToken(user._id),
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Login (email or mobile)
export const loginUser = async(req, res) => {
    try {
        const { identifier, password } = req.body; // identifier can be email or mobile

        if (!identifier || !password) {
            return res.status(400).json({ message: "Email/Mobile and password are required" });
        }

        // Find user by email or mobile
        const user = await User.findOne({
            $or: [{ email: identifier }, { mobile: identifier }]
        });

        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                mobile: user.mobile,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: "Invalid email/mobile or password" });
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

// Update user (name, email, mobile)
export const updateUser = async(req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        const { name, email, mobile } = req.body;
        if (!name || (!email && !mobile)) {
            return res.status(400).json({ message: "Name and email or mobile are required" });
        }

        // Check if new email or mobile is already in use
        if (email && email !== user.email) {
            const emailExists = await User.findOne({ email });
            if (emailExists) return res.status(400).json({ message: "Email already in use" });
        }

        if (mobile && mobile !== user.mobile) {
            const mobileExists = await User.findOne({ mobile });
            if (mobileExists) return res.status(400).json({ message: "Mobile number already in use" });
        }

        user.name = name;
        if (email) user.email = email;
        if (mobile) user.mobile = mobile;

        const updatedUser = await user.save();

        res.status(200).json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            mobile: updatedUser.mobile,
            token: generateToken(updatedUser._id),
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};