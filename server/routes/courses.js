import { Router } from 'express';
import { Course } from '../models/Course.js';
import { Task } from '../models/Task.js';
import { HttpError } from '../middleware/HttpError.js';

const router = Router();

function pickFields(body = {}) {
  const data = {};
  for (const field of ['name', 'code']) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  return data;
}

async function findCourse(id) {
  const course = await Course.findById(id);
  if (!course) throw new HttpError(404, 'Course not found');
  return course;
}

router.get('/', async (req, res) => {
  const courses = await Course.find().sort({ code: 1 });
  res.json(courses);
});

router.get('/:id', async (req, res) => {
  res.json(await findCourse(req.params.id));
});

router.post('/', async (req, res) => {
  const course = await Course.create(pickFields(req.body));
  res.status(201).json(course);
});

router.patch('/:id', async (req, res) => {
  const course = await findCourse(req.params.id);
  course.set(pickFields(req.body));
  await course.save();
  res.json(course);
});

router.delete('/:id', async (req, res) => {
  const course = await findCourse(req.params.id);
  if (await Task.exists({ course: course._id })) {
    throw new HttpError(409, 'Course still has tasks. Delete its tasks first.');
  }
  await course.deleteOne();
  res.status(204).end();
});

export default router;