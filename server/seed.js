import mongoose from 'mongoose';
import { Course } from './models/Course.js';
import { Task } from './models/Task.js';

if (!process.env.MONGODB_URI) {
  console.error('Missing required environment variables: MONGODB_URI');
  process.exit(1);
}

const courses = [
  { code: 'WEB101', name: 'Web Programming', tasks: ['Read about Express routers', 'Write the Dockerfile', 'Configure nginx'] },
  { code: 'DB201', name: 'Database Systems', tasks: ['Practise MongoDB queries', 'Study indexes'] },
  { code: 'MATH110', name: 'Discrete Mathematics', tasks: ['Solve problem set 3'] },
];

await mongoose.connect(process.env.MONGODB_URI);
await Course.init();

const options = { upsert: true, returnDocument: 'after', runValidators: true };

for (const { code, name, tasks } of courses) {
  const course = await Course.findOneAndUpdate({ code }, { $setOnInsert: { code, name } }, options);
  for (const title of tasks) {
    const key = { title, course: course._id };
    await Task.findOneAndUpdate(key, { $setOnInsert: key }, options);
  }
}

console.log(`Seed done: ${await Course.countDocuments()} courses, ${await Task.countDocuments()} tasks`);
await mongoose.disconnect();