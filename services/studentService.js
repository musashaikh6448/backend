import mongoose from "mongoose";
import Student from "../models/studentModel.js";
import { createAppError } from "../middlewares/errorMiddleware.js";

const ALLOWED_STUDENT_FIELDS = [
  "name",
  "email",
  "mobile",
  "gender",
  "dateOfBirth",
  "course",
  "address",
  "city",
  "joiningDate",
];

const pickStudentFields = (payload) => {
  const sanitized = {};

  for (const field of ALLOWED_STUDENT_FIELDS) {
    if (payload[field] !== undefined) {
      sanitized[field] =
        typeof payload[field] === "string" ? payload[field].trim() : payload[field];
    }
  }

  return sanitized;
};

const ensureValidObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createAppError("Invalid student ID", 400);
  }
};

export const createStudent = async (userId, studentData) => {
  const sanitized = pickStudentFields(studentData);
  return Student.create({
    ...sanitized,
    userId,
  });
};

export const createMultipleStudents = async (userId, studentsData) => {
  const documents = studentsData.map((item) => ({
    ...pickStudentFields(item),
    userId,
  }));

  return Student.insertMany(documents, { runValidators: true });
};

export const getAllStudents = async (userId) => {
  return Student.find({ userId }).sort({ createdAt: -1 });
};

export const getStudentById = async (studentId, userId) => {
  ensureValidObjectId(studentId);

  const student = await Student.findOne({ _id: studentId, userId });
  if (!student) {
    throw createAppError("Student not found", 404);
  }

  return student;
};

export const updateStudent = async (studentId, userId, updateData) => {
  ensureValidObjectId(studentId);

  const sanitized = pickStudentFields(updateData);
  if (Object.keys(sanitized).length === 0) {
    throw createAppError("No valid fields provided for update", 400);
  }

  const student = await Student.findOneAndUpdate(
    { _id: studentId, userId },
    sanitized,
    { new: true, runValidators: true }
  );

  if (!student) {
    throw createAppError("Student not found", 404);
  }

  return student;
};

export const deleteStudent = async (studentId, userId) => {
  ensureValidObjectId(studentId);

  const student = await Student.findOneAndDelete({ _id: studentId, userId });
  if (!student) {
    throw createAppError("Student not found", 404);
  }

  return student;
};
