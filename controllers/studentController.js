import * as studentService from "../services/studentService.js";
import { createAppError } from "../middlewares/errorMiddleware.js";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const MOBILE_REGEX = /^[0-9]{10,15}$/;
const VALID_GENDERS = ["Male", "Female", "Other"];
const REQUIRED_FIELDS = [
  "name",
  "email",
  "mobile",
  "gender",
  "dateOfBirth",
  "course",
  "address",
  "city",
];

const validateStudentPayload = (payload, isUpdate = false) => {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw createAppError("Invalid student payload", 400);
  }

  if (!isUpdate) {
    const missingFields = REQUIRED_FIELDS.filter((field) => {
      const value = payload[field];
      return value === undefined || value === null || String(value).trim() === "";
    });

    if (missingFields.length > 0) {
      throw createAppError(
        `Missing required fields: ${missingFields.join(", ")}`,
        400
      );
    }
  }

  if (payload.email !== undefined && !EMAIL_REGEX.test(String(payload.email).trim())) {
    throw createAppError("Please provide a valid student email address", 400);
  }

  if (payload.mobile !== undefined && !MOBILE_REGEX.test(String(payload.mobile).trim())) {
    throw createAppError("Mobile number must contain 10 to 15 digits", 400);
  }

  if (payload.gender !== undefined && !VALID_GENDERS.includes(payload.gender)) {
    throw createAppError("Gender must be Male, Female, or Other", 400);
  }

  if (payload.dateOfBirth !== undefined && Number.isNaN(Date.parse(payload.dateOfBirth))) {
    throw createAppError("Please provide a valid dateOfBirth", 400);
  }

  if (payload.joiningDate !== undefined && Number.isNaN(Date.parse(payload.joiningDate))) {
    throw createAppError("Please provide a valid joiningDate", 400);
  }
};

export const createStudent = async (req, res, next) => {
  try {
    if (Array.isArray(req.body)) {
      if (req.body.length === 0) {
        throw createAppError("Student list cannot be empty", 400);
      }

      req.body.forEach((student) => validateStudentPayload(student, false));

      const students = await studentService.createMultipleStudents(
        req.user._id,
        req.body
      );

      return res.status(201).json({
        success: true,
        message: "Students created successfully",
        count: students.length,
        data: students,
      });
    }

    validateStudentPayload(req.body, false);

    const student = await studentService.createStudent(req.user._id, req.body);

    res.status(201).json({
      success: true,
      message: "Student created successfully",
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

export const getStudents = async (req, res, next) => {
  try {
    const students = await studentService.getAllStudents(req.user._id);

    res.status(200).json({
      success: true,
      message: "Students fetched successfully",
      count: students.length,
      data: students,
    });
  } catch (error) {
    next(error);
  }
};

export const getStudentById = async (req, res, next) => {
  try {
    const student = await studentService.getStudentById(
      req.params.id,
      req.user._id
    );

    res.status(200).json({
      success: true,
      message: "Student fetched successfully",
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

export const updateStudent = async (req, res, next) => {
  try {
    validateStudentPayload(req.body, true);

    const student = await studentService.updateStudent(
      req.params.id,
      req.user._id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Student updated successfully",
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteStudent = async (req, res, next) => {
  try {
    const student = await studentService.deleteStudent(
      req.params.id,
      req.user._id
    );

    res.status(200).json({
      success: true,
      message: "Student deleted successfully",
      data: student,
    });
  } catch (error) {
    next(error);
  }
};
