import mongoose from 'mongoose';
import { toJSON } from './toJSON.js';

const courseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must have at least 2 characters'],
      maxlength: [80, 'Name must have at most 80 characters'],
    },
    code: {
      type: String,
      required: [true, 'Code is required'],
      trim: true,
      uppercase: true,
      unique: true,
    },
  },
  { timestamps: true, toJSON }
);

export const Course = mongoose.model('Course', courseSchema);