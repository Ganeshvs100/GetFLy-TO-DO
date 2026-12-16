const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'test_jwt_secret_key_for_getfly_todo';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.NODE_ENV = 'test';

const { app } = require('../server');

let mongoServer;
let userAToken;
let userAId;
let userBToken;
let userATaskId;
let userAOverdueTaskId;

describe('GetFly To-Do Backend API & Security Tests', () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('GET /api/health returns 200', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  describe('Authentication', () => {
    it('registers User A with valid details', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'User A',
        email: 'usera@example.com',
        password: 'password123',
        confirmPassword: 'password123',
      });

      assert.equal(res.status, 201);
      assert.equal(res.body.success, true);
      assert.ok(res.body.token);
      assert.equal(res.body.user.email, 'usera@example.com');
      assert.equal(res.body.user.password, undefined);
      userAToken = res.body.token;
      userAId = res.body.user.id;
    });

    it('rejects duplicate email registration with 409', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Duplicate User',
        email: 'usera@example.com',
        password: 'password123',
        confirmPassword: 'password123',
      });

      assert.equal(res.status, 409);
      assert.equal(res.body.success, false);
    });

    it('rejects mismatched passwords during registration', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Bad User',
        email: 'bad@example.com',
        password: 'password123',
        confirmPassword: 'password456',
      });

      assert.equal(res.status, 400);
    });

    it('rejects invalid login credentials with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'usera@example.com',
        password: 'wrongpassword',
      });

      assert.equal(res.status, 401);
    });

    it('logs in User A and fetches /api/auth/me', async () => {
      const loginRes = await request(app).post('/api/auth/login').send({
        email: 'usera@example.com',
        password: 'password123',
      });
      assert.equal(loginRes.status, 200);
      assert.ok(loginRes.body.token);

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${loginRes.body.token}`);
      assert.equal(meRes.status, 200);
      assert.equal(meRes.body.user.email, 'usera@example.com');
    });

    it('rejects unauthenticated and invalid JWT requests with 401', async () => {
      const noToken = await request(app).get('/api/tasks');
      assert.equal(noToken.status, 401);

      const badToken = await request(app)
        .get('/api/tasks')
        .set('Authorization', 'Bearer invalid.jwt.token');
      assert.equal(badToken.status, 401);
    });
  });

  describe('Task Management & Statistics', () => {
    it('creates upcoming and overdue tasks for User A (ignoring spoofed userId)', async () => {
      const futureDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10);
      const pastDate = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10);

      const res1 = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userAToken}`)
        .send({
          userId: new mongoose.Types.ObjectId().toString(), // spoof attempt
          title: 'Finish GetFly Internship API',
          description: 'Implement JWT and Mongoose models',
          priority: 'High',
          dueDate: futureDate,
          dueTime: '18:00',
        });

      assert.equal(res1.status, 201);
      assert.equal(res1.body.task.userId, userAId);
      userATaskId = res1.body.task._id;

      const res2 = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userAToken}`)
        .send({
          title: 'Overdue Report',
          priority: 'Low',
          dueDate: pastDate,
          dueTime: '09:00',
        });

      assert.equal(res2.status, 201);
      userAOverdueTaskId = res2.body.task._id;
    });

    it('fetches tasks, stats, search, priority filter, and dueDate sort for User A', async () => {
      const res = await request(app)
        .get('/api/tasks?sort=dueDateAsc')
        .set('Authorization', `Bearer ${userAToken}`);

      assert.equal(res.status, 200);
      assert.equal(res.body.stats.total, 2);
      assert.equal(res.body.stats.pending, 2);
      assert.equal(res.body.stats.overdue, 1);
      assert.equal(res.body.stats.upcoming, 1);
      assert.equal(res.body.tasks[0]._id, userAOverdueTaskId);

      const searchRes = await request(app)
        .get('/api/tasks?search=GetFly&priority=High')
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(searchRes.status, 200);
      assert.equal(searchRes.body.tasks.length, 1);
      assert.equal(searchRes.body.tasks[0]._id, userATaskId);
    });

    it('updates, completes, and reopens User A task', async () => {
      const updateRes = await request(app)
        .put(`/api/tasks/${userATaskId}`)
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ title: 'Finish GetFly Internship App', priority: 'Medium' });

      assert.equal(updateRes.status, 200);
      assert.equal(updateRes.body.task.title, 'Finish GetFly Internship App');
      assert.equal(updateRes.body.task.priority, 'Medium');

      const completeRes = await request(app)
        .patch(`/api/tasks/${userATaskId}/complete`)
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(completeRes.status, 200);
      assert.equal(completeRes.body.task.status, 'Completed');

      const reopenRes = await request(app)
        .patch(`/api/tasks/${userATaskId}/complete`)
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(reopenRes.status, 200);
      assert.equal(reopenRes.body.task.status, 'Pending');
    });
  });

  describe('CRITICAL: Multi-User Data Isolation', () => {
    it('registers User B and ensures User B cannot see, edit, complete, or delete User A tasks', async () => {
      const regB = await request(app).post('/api/auth/register').send({
        name: 'User B',
        email: 'userb@example.com',
        password: 'password123',
        confirmPassword: 'password123',
      });
      assert.equal(regB.status, 201);
      userBToken = regB.body.token;

      // User B sees 0 tasks
      const listB = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${userBToken}`);
      assert.equal(listB.status, 200);
      assert.equal(listB.body.tasks.length, 0);
      assert.equal(listB.body.stats.total, 0);

      // User B cannot view User A task
      const getRes = await request(app)
        .get(`/api/tasks/${userATaskId}`)
        .set('Authorization', `Bearer ${userBToken}`);
      assert.equal(getRes.status, 403);

      // User B cannot edit User A task
      const putRes = await request(app)
        .put(`/api/tasks/${userATaskId}`)
        .set('Authorization', `Bearer ${userBToken}`)
        .send({ title: 'Hacked Title' });
      assert.equal(putRes.status, 403);

      // User B cannot complete User A task
      const patchRes = await request(app)
        .patch(`/api/tasks/${userATaskId}/complete`)
        .set('Authorization', `Bearer ${userBToken}`);
      assert.equal(patchRes.status, 403);

      // User B cannot delete User A task
      const delRes = await request(app)
        .delete(`/api/tasks/${userATaskId}`)
        .set('Authorization', `Bearer ${userBToken}`);
      assert.equal(delRes.status, 403);
    });
  });

  describe('Task Deletion & Profile Management', () => {
    it('allows User A to delete their own task', async () => {
      const delRes = await request(app)
        .delete(`/api/tasks/${userAOverdueTaskId}`)
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(delRes.status, 200);
    });

    it('updates User A profile name and changes password with verification', async () => {
      const profileRes = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ name: 'User A Updated' });
      assert.equal(profileRes.status, 200);
      assert.equal(profileRes.body.user.name, 'User A Updated');

      const badPw = await request(app)
        .put('/api/users/change-password')
        .set('Authorization', `Bearer ${userAToken}`)
        .send({
          currentPassword: 'wrongpassword',
          newPassword: 'newpassword123',
          confirmNewPassword: 'newpassword123',
        });
      assert.equal(badPw.status, 401);

      const goodPw = await request(app)
        .put('/api/users/change-password')
        .set('Authorization', `Bearer ${userAToken}`)
        .send({
          currentPassword: 'password123',
          newPassword: 'newpassword123',
          confirmNewPassword: 'newpassword123',
        });
      assert.equal(goodPw.status, 200);

      const loginNew = await request(app).post('/api/auth/login').send({
        email: 'usera@example.com',
        password: 'newpassword123',
      });
      assert.equal(loginNew.status, 200);
    });
  });
});
