import User from "../models/userModel.js";
import generateToken from "../helpers/generateToken.js";
import { createAppError } from "../middlewares/errorMiddleware.js";

const formatAuthResponse = (user) => ({
  user: {
    _id: user._id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  },
  token: generateToken(user._id),
});

export const registerUser = async ({ name, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw createAppError("User with this email already exists", 409);
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
  });

  return formatAuthResponse(user);
};

export const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select("+password");
  if (!user) {
    throw createAppError("Invalid email or password", 401);
  }

  const isPasswordMatch = await user.matchPassword(password);
  if (!isPasswordMatch) {
    throw createAppError("Invalid email or password", 401);
  }

  return formatAuthResponse(user);
};

export const getUserProfile = async (userId) => {
  const user = await User.findById(userId).select("-password");
  if (!user) {
    throw createAppError("User not found", 404);
  }

  return user;
};
