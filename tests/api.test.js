const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const bcrypt = require('bcryptjs');

// Set test-only login settings before loading the application.
// These values are used only while automated tests are running.
process.env.SESSION_SECRET = 'test-session-secret-for-automated-tests';
process.env.ADMIN_USERNAME = 'test-admin';
process.env.ADMIN_PASSWORD_HASH = bcrypt.hashSync('TestPassword123!', 4);

const app = require('../server/server');

test('Wakanda Warriors API tests', async (t) => {

    await t.test('Public users can view the player list', async () => {
        const response = await request(app)
            .get('/api/players')
            .expect(200);

        assert.ok(Array.isArray(response.body));
        assert.ok(response.body.length > 0);
    });
   
       await t.test('Public users can view the match schedule', async () => {
        const response = await request(app)
            .get('/api/matches')
            .expect(200);

        assert.ok(Array.isArray(response.body));
    });

    await t.test('Users who are not logged in cannot add players', async () => {
        await request(app)
            .post('/api/players')
            .send({
                name: 'Unauthorized Test',
                number: 25,
                position: 'Forward'
            })
            .expect(401);
    });

    const admin = request.agent(app);

    await t.test('Administrator can log in', async () => {
        await admin
            .post('/api/login')
            .send({
                username: 'test-admin',
                password: 'TestPassword123!'
            })
            .expect(200);
    });

    await t.test('Server rejects an invalid jersey number', async () => {
        const response = await admin
            .post('/api/players')
            .send({
                name: 'Invalid Test',
                number: 150,
                position: 'Forward'
            })
            .expect(400);

        assert.match(response.body.message, /Jersey number/);
    });

    await t.test('Administrator can add and delete a player', async () => {
        const createResponse = await admin
            .post('/api/players')
            .send({
                name: 'Automated Test Player',
                number: 25,
                position: 'Forward'
            })
            .expect(201);

        assert.equal(createResponse.body.name, 'Automated Test Player');

        await admin
            .delete(`/api/players/${createResponse.body.id}`)
            .expect(200);
    });
});