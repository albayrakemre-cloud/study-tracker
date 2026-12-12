import { Router } from 'express';
import mongoose from 'mongoose';
import { Task, STATUSES } from '../models/Task.js';
import { Course } from '../models/Course.js';
import { HttpError } from '../middleware/HttpError.js';

const router = Router();
const COURSE_FIELDS = 'name code';
const MAX_LIMIT = 50;

function pickFields(body = {}, allowed) {
  const data = {};
  for (const field of allowed) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  return data;
}

function invalid(field, message) {
  return new HttpError(400, 'Validation failed', [{ field, message }]);
}

function positiveInteger(value, fallback, field, max = Number.MAX_SAFE_INTEGER) {
  if (value === undefined) return fallback;
  const number = Number(value);
  if (typeof value !== 'string' || !/^\d+$/.test(value) || number < 1 || number > max) {
    const range = max === Number.MAX_SAFE_INTEGER ? '1 or more' : `from 1 to ${max}`;
    throw invalid(field, `${field} must be a whole number, ${range}`);
  }
  return number;
}

function isId(value) {
  return typeof value === 'string' && mongoose.isObjectIdOrHexString(value);
}

async function findTask(id) {
  const task = await Task.findById(id);
  if (!task) throw new HttpError(404, 'Task not found');
  return task;
}

router.get('/', async (req, res) => {
  const { status, course } = req.query;
  const filter = {};

  if (status !== undefined) {
    if (!STATUSES.includes(status)) throw invalid('status', 'Status must be todo, doing or done');
    filter.status = status;
  }
  if (course !== undefined) {
    if (!isId(course)) throw new HttpError(400, 'Invalid id');
    filter.course = course;
  }

  const page = positiveInteger(req.query.page, 1, 'page');
  const limit = positiveInteger(req.query.limit, 10, 'limit', MAX_LIMIT);

  const [items, total] = await Promise.all([
    Task.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('course', COURSE_FIELDS),
    Task.countDocuments(filter),
  ]);

  res.json({ items, page, limit, total });
});

router.get('/:id', async (req, res) => {
  const task = await findTask(req.params.id);
  await task.populate('course', COURSE_FIELDS);
  res.json(task);
});

router.post('/', async (req, res) => {
  const data = pickFields(req.body, ['title', 'course', 'status', 'dueDate']);

  if (data.course !== undefined && data.course !== null) {
    if (!isId(data.course)) throw new HttpError(400, 'Invalid id');
    if (!(await Course.exists({ _id: data.course }))) {
      throw new HttpError(404, 'Course not found');
    }
  }

  const task = await Task.create(data);

  if (!(await Course.exists({ _id: task.course }))) {
    await task.deleteOne();
    throw new HttpError(404, 'Course not found');
  }

  await task.populate('course', COURSE_FIELDS);
  res.status(201).json(task);
});

router.patch('/:id', async (req, res) => {
  const task = await findTask(req.params.id);
  task.set(pickFields(req.body, ['title', 'status', 'dueDate']));
  await task.save(); // save() runs the schema validators
  await task.populate('course', COURSE_FIELDS);
  res.json(task);
});

router.delete('/:id', async (req, res) => {
  const task = await findTask(req.params.id);
  await task.deleteOne();
  res.status(204).end();
});

export default router;