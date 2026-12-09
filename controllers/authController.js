import {
  getUserProfile,
  loginUser,
  registerUser,
} from "../services/authService.js";
import { createAppError } from "../middlewares/errorMiddleware.js";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      throw createAppError("Name, email, and password are required", 400);
    }

    if (typeof name !== "string" || name.trim().length < 2) {
      throw createAppError("Name must be at least 2 characters", 400);
    }

    if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
      throw createAppError("Please provide a valid email address", 400);
    }

    if (typeof password !== "string" || password.length < 6) {
      throw createAppError("Password must be at least 6 characters", 400);
    }

    const result = await registerUser({ name, email, password });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw createAppError("Email and password are required", 400);
    }

    if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
      throw createAppError("Please provide a valid email address", 400);
    }

    const result = await loginUser({ email, password });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const user = await getUserProfile(req.user._id);

    res.status(200).json({
      success: true,
      message: "User profile fetched successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (_req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: "Logged out successfully. Please remove the token on the client.",
    });
  } catch (error) {
    next(error);
  }
};
