import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import { createAppError } from "./errorMiddleware.js";

export const protect = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next(createAppError("Not authorized, token missing", 401));
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return next(createAppError("Not authorized, token missing", 401));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return next(createAppError("Not authorized, user not found", 401));
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};
