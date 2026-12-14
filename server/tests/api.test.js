require('dotenv').config();
const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');
const Project = require('../src/models/Project');
const Task = require('../src/models/Task');

const TEST_URI =
  process.env.MONGO_URI_TEST ||
  (process.env.MONGO_URI
    ? process.env.MONGO_URI.replace(/\/[^/?]+(\?|$)/, '/flowboard_test$1')
    : 'mongodb://127.0.0.1:27017/flowboard_test');

beforeAll(async () => {
  await mongoose.connect(TEST_URI);
});

afterEach(async () => {
  await Task.deleteMany({});
  await Project.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.dropDatabase().catch(() => {});
  await mongoose.connection.close();
});

describe('FlowBoard API', () => {
  test('POST /api/projects creates a project and GET /api/projects returns it', async () => {
    const createRes = await request(app)
      .post('/api/projects')
      .send({ name: 'Cloud Migration', description: 'Move legacy APIs' });

    expect(createRes.status).toBe(201);
    expect(createRes.body).toHaveProperty('_id');
    expect(createRes.body.name).toBe('Cloud Migration');

    const listRes = await request(app).get('/api/projects');
    expect(listRes.status).toBe(200);
    expect(listRes.body).toHaveLength(1);
    expect(listRes.body[0].name).toBe('Cloud Migration');
  });

  test('POST /api/projects returns 400 when name is missing or too short', async () => {
    const res = await request(app).post('/api/projects').send({ name: 'A' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('message');
  });

  test('POST /api/tasks creates a task in backlog with initial history', async () => {
    const proj = await Project.create({ name: 'Backend Revamp' });

    const res = await request(app).post('/api/tasks').send({
      project: proj._id.toString(),
      title: 'Set up CI',
      priority: 'high',
      assignee: 'Mahalakshmi',
    });

    expect(res.status).toBe(201);
    expect(res.body.status).toBe('backlog');
    expect(res.body.priority).toBe('high');
    expect(res.body.history).toHaveLength(1);
    expect(res.body.history[0].to).toBe('backlog');
  });

  test('PATCH /api/tasks/:id/move enforces valid transitions and records history', async () => {
    const proj = await Project.create({ name: 'Workflow App' });
    const task = await Task.create({
      project: proj._id,
      title: 'Write API tests',
      history: [{ from: null, to: 'backlog' }],
    });

    // Invalid jump: backlog -> done should fail with 400
    const badMove = await request(app)
      .patch(`/api/tasks/${task._id}/move`)
      .send({ status: 'done' });
    expect(badMove.status).toBe(400);

    // Valid moves: backlog -> in_progress -> review -> done
    const m1 = await request(app)
      .patch(`/api/tasks/${task._id}/move`)
      .send({ status: 'in_progress' });
    expect(m1.status).toBe(200);
    expect(m1.body.status).toBe('in_progress');
    expect(m1.body.startedAt).toBeTruthy();

    const m2 = await request(app)
      .patch(`/api/tasks/${task._id}/move`)
      .send({ status: 'review' });
    expect(m2.status).toBe(200);
    expect(m2.body.status).toBe('review');

    const m3 = await request(app)
      .patch(`/api/tasks/${task._id}/move`)
      .send({ status: 'done' });
    expect(m3.status).toBe(200);
    expect(m3.body.status).toBe('done');
    expect(m3.body.completedAt).toBeTruthy();
    expect(m3.body.history).toHaveLength(4);
  });

  test('GET /api/stats returns aggregated task counts', async () => {
    const proj = await Project.create({ name: 'Analytics Test' });
    await Task.create({
      project: proj._id,
      title: 'Overdue task',
      dueDate: new Date(Date.now() - 48 * 60 * 60 * 1000),
      history: [{ from: null, to: 'backlog' }],
    });

    const res = await request(app)
      .get('/api/stats')
      .query({ project: proj._id.toString() });

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.byStatus.backlog).toBe(1);
    expect(res.body.overdue).toBe(1);
  });

  test('DELETE /api/projects/:id removes project and its tasks', async () => {
    const proj = await Project.create({ name: 'Cleanup Project' });
    await Task.create({
      project: proj._id,
      title: 'Child task',
      history: [{ from: null, to: 'backlog' }],
    });

    const delRes = await request(app).delete(`/api/projects/${proj._id}`);
    expect(delRes.status).toBe(200);

    const remainingTasks = await Task.find({ project: proj._id });
    expect(remainingTasks).toHaveLength(0);
  });
});