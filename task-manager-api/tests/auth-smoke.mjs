// Run with Node 18+ while Taskly is running. Creates two test accounts.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
const base = process.env.API_URL || 'http://localhost:3000';
const password = 'Demo-password-123!';
const suffix = randomUUID();
async function call(path, method, expected, body, token) {
    const response = await fetch(base + path, {
        method,
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        ...(body === undefined ? {} : { body: JSON.stringify(body) })
    });
    const data = response.status === 204 ? null : await response.json();
    assert.equal(response.status, expected, `${method} ${path}: ${JSON.stringify(data)}`);
    console.log(`${method} ${path}: ${expected} OK`);
    return data;
}
const a = { name: 'Test A', email: `a-${suffix}@example.com`, password };
const b = { name: 'Test B', email: `b-${suffix}@example.com`, password };
await call('/auth/register', 'POST', 400, { ...a, role: 'ADMIN' });
const created = await call('/auth/register', 'POST', 201, a);
assert.equal(created.role, 'USER');
assert.ok(!('passwordHash' in created) && !('password' in created));
await call('/auth/register', 'POST', 409, a);
await call('/auth/register', 'POST', 201, b);
await call('/auth/login', 'POST', 401, { email: a.email, password: 'wrong' });
const loginA = await call('/auth/login', 'POST', 200, { email: a.email, password });
const loginB = await call('/auth/login', 'POST', 200, { email: b.email, password });
const A = loginA.token, B = loginB.token;
await call('/tasks', 'GET', 401);
await call('/tasks', 'GET', 401, undefined, 'invalid-token');
await call('/auth/admin', 'GET', 403, undefined, A);
await call('/tasks', 'POST', 400, { title: 'Invalid', date: '2026-02-30' }, A);
await call('/tasks', 'POST', 400, { title: 'Invalid', date: '2026-12-01', userId: loginB.user.id }, A);
const task = await call('/tasks', 'POST', 201, { title: 'Private task', date: '2026-12-01' }, A);
assert.equal(task.userId, loginA.user.id);
const own = await call('/tasks', 'GET', 200, undefined, A);
assert.ok(own.some(item => item.id === task.id));
const other = await call('/tasks', 'GET', 200, undefined, B);
assert.ok(!other.some(item => item.id === task.id));
await call(`/tasks/${task.id}`, 'GET', 404, undefined, B);
await call(`/tasks/${task.id}`, 'PATCH', 404, { completed: true }, B);
await call(`/tasks/${task.id}`, 'DELETE', 404, undefined, B);
await call(`/tasks/${task.id}`, 'PATCH', 400, { completed: 'true' }, A);
await call(`/tasks/${task.id}`, 'PATCH', 400, { userId: loginB.user.id }, A);
const updated = await call(`/tasks/${task.id}`, 'PATCH', 200, { completed: true }, A);
assert.equal(updated.completed, true);
await call(`/tasks/${task.id}`, 'GET', 200, undefined, A);
await call(`/tasks/${task.id}`, 'DELETE', 204, undefined, A);
await call(`/tasks/${task.id}`, 'GET', 404, undefined, A);
console.log('All smoke tests passed. Two test accounts remain in the database.');
