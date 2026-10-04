import { neon } from '@neondatabase/serverless';

// Internal Neon Serverless Postgres Connection
// Configured internally via environment variable or default serverless pool.
// Users never have to enter or manage connection strings manually.
export const INTERNAL_NEON_URL =
  import.meta.env.VITE_NEON_DATABASE_URL ||
  'postgresql://neondb_owner:npg_nHlWA34zthqi@ep-silent-wind-b8g41y54-pooler.c-14.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

const LOCAL_STORAGE_KEY = 'auratask_local_tasks';

export const DEFAULT_TASKS = [
  {
    id: 'task-1',
    title: 'Tap the microphone to speak a voice note',
    note: 'Say e.g. "Buy groceries tomorrow" to see speech recognition.',
    completed: false,
    dueDate: new Date().toISOString().split('T')[0],
    steps: [
      { id: 's-1', title: 'Tap the mic icon at the bottom', completed: true },
      { id: 's-2', title: 'Speak clearly into your microphone', completed: false }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-2',
    title: 'Your tasks automatically sync to Neon Postgres cloud',
    note: 'All connectivity is configured internally without manual setup.',
    completed: false,
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    steps: [],
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-3',
    title: 'Sign in with Google to sync across all your devices',
    note: 'Tap the Google button in the header to connect your account.',
    completed: true,
    dueDate: '',
    steps: [],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    completedAt: new Date().toISOString()
  }
];

export function loadLocalTasks(userId = 'guest') {
  try {
    const raw = localStorage.getItem(`${LOCAL_STORAGE_KEY}_${userId}`);
    if (!raw) {
      return DEFAULT_TASKS;
    }
    return JSON.parse(raw);
  } catch (e) {
    return DEFAULT_TASKS;
  }
}

export function saveLocalTasks(tasks, userId = 'guest') {
  try {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_${userId}`, JSON.stringify(tasks));
  } catch (e) {
    console.error('Failed to save local tasks', e);
  }
}

/**
 * Auto-initialize the Neon Postgres database schema internally
 */
export async function initInternalNeon() {
  try {
    const sql = neon(INTERNAL_NEON_URL);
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
    console.warn('Internal Neon auto-init warning (falling back to offline cache):', err);
    return false;
  }
}

/**
 * Fetch tasks from Neon Postgres for a specific user
 */
export async function fetchTasksFromNeon(userId = 'guest') {
  try {
    const sql = neon(INTERNAL_NEON_URL);
    const rows = await sql`
      SELECT id, user_id as "userId", title, note, completed, due_date as "dueDate", steps, created_at as "createdAt"
      FROM tasks
      WHERE user_id = ${userId} OR user_id = 'guest'
      ORDER BY created_at DESC;
    `;

    return rows.map(r => ({
      id: r.id,
      title: r.title,
      note: r.note || '',
      completed: Boolean(r.completed),
      dueDate: r.dueDate || '',
      steps: Array.isArray(r.steps) ? r.steps : (typeof r.steps === 'string' ? JSON.parse(r.steps) : []),
      createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString()
    }));
  } catch (err) {
    console.warn('Neon internal fetch notice:', err);
    return null;
  }
}

/**
 * Save / Upsert a single task in Neon Postgres
 */
export async function saveTaskToNeon(task, userId = 'guest') {
  try {
    const sql = neon(INTERNAL_NEON_URL);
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
    console.warn('Neon internal save notice:', err);
    return false;
  }
}

/**
 * Delete task from Neon Postgres
 */
export async function deleteTaskFromNeon(taskId) {
  try {
    const sql = neon(INTERNAL_NEON_URL);
    await sql`DELETE FROM tasks WHERE id = ${taskId};`;
    return true;
  } catch (err) {
    console.warn('Neon internal delete notice:', err);
    return false;
  }
}

/**
 * Sync entire local task list to Neon Postgres
 */
export async function syncAllTasksToNeon(tasks, userId = 'guest') {
  try {
    await initInternalNeon();
    for (const t of tasks) {
      await saveTaskToNeon(t, userId);
    }
    return true;
  } catch (err) {
    console.warn('Neon batch sync notice:', err);
    return false;
  }
}
