import mongoose from 'mongoose';
import { toJSON } from './toJSON.js';

export const STATUSES = ['todo', 'doing', 'done'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [1, 'Title must have at least 1 character'],
      maxlength: [120, 'Title must have at most 120 characters'],
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course is required'],
    },
    status: {
      type: String,
      required: [true, 'Status is required'],
      enum: { values: STATUSES, message: 'Status must be todo, doing or done' },
      default: 'todo',
    },
    dueDate: { type: Date },
  },
  { timestamps: true, toJSON }
);

export const Task = mongoose.model('Task', taskSchema);