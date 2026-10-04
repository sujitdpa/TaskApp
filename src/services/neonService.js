import { neon } from '@neondatabase/serverless';

// User's Direct Neon Serverless Postgres Connection
// All tasks are read and written directly to Neon PostgreSQL (no local storage).
export const INTERNAL_NEON_URL =
  import.meta.env.VITE_NEON_DATABASE_URL ||
  'postgresql://neondb_owner:npg_nHlWA34zthqi@ep-silent-wind-b8g41y54-pooler.c-14.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

const sql = neon(INTERNAL_NEON_URL);

/**
 * Auto-initialize the Neon Postgres database schema
 */
export async function initInternalNeon() {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS tasks (
        id VARCHAR(64) PRIMARY KEY,
        user_id VARCHAR(128) DEFAULT 'guest',
        title VARCHAR(255) NOT NULL,
        note TEXT,
        completed BOOLEAN DEFAULT FALSE,
        due_date VARCHAR(64),
        steps JSONB DEFAULT '[]'::jsonb,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `;
    return true;
  } catch (err) {
    console.error('Neon schema initialization error:', err);
    throw err;
  }
}

/**
 * Fetch all tasks directly from Neon Postgres
 */
export async function fetchTasksFromNeon(userId = 'guest') {
  try {
    await initInternalNeon();
    const rows = await sql`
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
  } catch (err) {
    console.error('Error fetching tasks directly from Neon:', err);
    throw err;
  }
}

/**
 * Save / Insert task directly into Neon Postgres
 */
export async function saveTaskToNeon(task, userId = 'guest') {
  try {
    const stepsJson = JSON.stringify(task.steps || []);

    await sql`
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
  } catch (err) {
    console.error('Error saving task directly to Neon:', err);
    throw err;
  }
}

/**
 * Toggle complete status directly in Neon Postgres
 */
export async function toggleTaskCompleteInNeon(taskId, completed) {
  try {
    await sql`
      UPDATE tasks 
      SET completed = ${Boolean(completed)}, updated_at = NOW() 
      WHERE id = ${taskId};
    `;
    return true;
  } catch (err) {
    console.error('Error updating task in Neon:', err);
    throw err;
  }
}

/**
 * Delete task directly from Neon Postgres
 */
export async function deleteTaskFromNeon(taskId) {
  try {
    await sql`DELETE FROM tasks WHERE id = ${taskId};`;
    return true;
  } catch (err) {
    console.error('Error deleting task directly from Neon:', err);
    throw err;
  }
}

/**
 * Test Neon Postgres database connection
 */
export async function testNeonConnection() {
  try {
    const res = await sql`SELECT 1 as ok, NOW() as server_time;`;
    return Boolean(res && res.length > 0);
  } catch (err) {
    console.error('Neon test connection error:', err);
    return false;
  }
}
