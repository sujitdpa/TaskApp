import { neon } from '@neondatabase/serverless';

export const INTERNAL_NEON_URL =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_NEON_DATABASE_URL) ||
  'postgresql://neondb_owner:npg_nHlWA34zthqi@ep-silent-wind-b8g41y54-pooler.c-14.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

// Direct database client fallback
const directSql = neon(INTERNAL_NEON_URL);

/**
 * Fetch all tasks directly from Neon Postgres via API or direct driver
 */
export async function fetchTasksFromNeon(userId = 'guest') {
  // 1. Try secure API route (Vercel Serverless / Vite middleware)
  try {
    const res = await fetch(`/api/tasks?userId=${encodeURIComponent(userId)}`);
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.tasks)) {
        return data.tasks;
      }
    }
  } catch (apiErr) {
    console.warn('API route /api/tasks notice, attempting direct driver:', apiErr);
  }

  // 2. Direct browser driver fallback
  try {
    const rows = await directSql`
      SELECT 
        id, 
        user_id as "userId", 
        title, 
        note, 
        completed, 
        due_date as "dueDate", 
        steps, 
        created_at as "createdAt"
      FROM tasks
      WHERE user_id = ${userId} OR user_id = 'guest'
      ORDER BY created_at DESC;
    `;

    return rows.map(r => ({
      id: r.id,
      userId: r.userId || userId,
      title: r.title,
      note: r.note || '',
      completed: Boolean(r.completed),
      dueDate: r.dueDate || '',
      steps: Array.isArray(r.steps) ? r.steps : (typeof r.steps === 'string' ? JSON.parse(r.steps) : []),
      createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString()
    }));
  } catch (directErr) {
    console.error('Direct Neon query error:', directErr);
    throw directErr;
  }
}

/**
 * Save / Insert task directly into Neon Postgres
 */
export async function saveTaskToNeon(task, userId = 'guest') {
  // 1. Try API route
  try {
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task, userId })
    });
    if (res.ok) return true;
  } catch (apiErr) {
    console.warn('API route /api/tasks notice, attempting direct driver:', apiErr);
  }

  // 2. Direct driver fallback
  const stepsJson = JSON.stringify(task.steps || []);
  await directSql`
    INSERT INTO tasks (id, user_id, title, note, completed, due_date, steps, updated_at)
    VALUES (
      ${task.id}, 
      ${userId}, 
      ${task.title}, 
      ${task.note || ''}, 
      ${Boolean(task.completed)}, 
      ${task.dueDate || null}, 
      ${stepsJson}::jsonb, 
      NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      title = EXCLUDED.title,
      note = EXCLUDED.note,
      completed = EXCLUDED.completed,
      due_date = EXCLUDED.due_date,
      steps = EXCLUDED.steps,
      updated_at = NOW();
  `;
  return true;
}

/**
 * Toggle complete status directly in Neon Postgres
 */
export async function toggleTaskCompleteInNeon(taskId, completed) {
  // 1. Try API route
  try {
    const res = await fetch('/api/tasks', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: taskId, completed })
    });
    if (res.ok) return true;
  } catch (apiErr) {
    console.warn('API route /api/tasks notice, attempting direct driver:', apiErr);
  }

  // 2. Direct driver fallback
  await directSql`
    UPDATE tasks 
    SET completed = ${Boolean(completed)}, updated_at = NOW() 
    WHERE id = ${taskId};
  `;
  return true;
}

/**
 * Delete task directly from Neon Postgres
 */
export async function deleteTaskFromNeon(taskId) {
  // 1. Try API route
  try {
    const res = await fetch(`/api/tasks?id=${encodeURIComponent(taskId)}`, {
      method: 'DELETE'
    });
    if (res.ok) return true;
  } catch (apiErr) {
    console.warn('API route /api/tasks notice, attempting direct driver:', apiErr);
  }

  // 2. Direct driver fallback
  await directSql`DELETE FROM tasks WHERE id = ${taskId};`;
  return true;
}

/**
 * Test Neon Postgres database connection
 */
export async function testNeonConnection() {
  try {
    const res = await fetch('/api/tasks?userId=test');
    if (res.ok) return true;
  } catch (e) {}

  try {
    const res = await directSql`SELECT 1 as ok;`;
    return Boolean(res && res.length > 0);
  } catch (err) {
    return false;
  }
}

