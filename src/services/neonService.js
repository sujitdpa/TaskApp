import { neon } from '@neondatabase/serverless';

const LOCAL_STORAGE_KEY = 'auratask_monochrome_v1';
const NEON_CONFIG_KEY = 'auratask_neon_url_v1';

export const DEFAULT_TASKS = [
  {
    id: 'task-1',
    title: 'Tap the microphone icon to try a voice note',
    note: 'Say e.g. "Buy groceries tomorrow" to see speech recognition in action.',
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
    title: 'Plan tomorrow’s priorities',
    note: 'Keep it to 3 main tasks for focus.',
    completed: false,
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    steps: [],
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-3',
    title: 'Sync across phone and laptop with Neon',
    note: 'Optional: Tap Settings to connect your free database.',
    completed: true,
    dueDate: '',
    steps: [],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    completedAt: new Date().toISOString()
  }
];

export function getStoredNeonUrl() {
  try {
    return localStorage.getItem(NEON_CONFIG_KEY) || '';
  } catch (e) {
    return '';
  }
}

export function saveStoredNeonUrl(url) {
  try {
    if (!url) {
      localStorage.removeItem(NEON_CONFIG_KEY);
    } else {
      localStorage.setItem(NEON_CONFIG_KEY, url.trim());
    }
  } catch (e) {
    console.error('Failed to save Neon URL', e);
  }
}

export function loadLocalTasks() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(DEFAULT_TASKS));
      return DEFAULT_TASKS;
    }
    return JSON.parse(raw);
  } catch (e) {
    return DEFAULT_TASKS;
  }
}

export function saveLocalTasks(tasks) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.error('Failed to save tasks', e);
  }
}

export async function testNeonConnection(connectionString) {
  if (!connectionString?.trim()) throw new Error('Please enter a connection URL.');
  const sql = neon(connectionString.trim());
  const res = await sql`SELECT 1 as ok;`;
  return res && res.length > 0;
}

export async function initNeonSchema(connectionString) {
  const sql = neon(connectionString.trim());
  await sql`
    CREATE TABLE IF NOT EXISTS tasks (
      id VARCHAR(64) PRIMARY KEY,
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
}

export async function fetchTasksFromNeon(connectionString) {
  const sql = neon(connectionString.trim());
  const rows = await sql`
    SELECT id, title, note, completed, due_date as "dueDate", steps, created_at as "createdAt"
    FROM tasks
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
}

export async function saveTaskToNeon(connectionString, task) {
  const sql = neon(connectionString.trim());
  const stepsJson = JSON.stringify(task.steps || []);

  await sql`
    INSERT INTO tasks (id, title, note, completed, due_date, steps, updated_at)
    VALUES (${task.id}, ${task.title}, ${task.note || ''}, ${Boolean(task.completed)}, ${task.dueDate || null}, ${stepsJson}::jsonb, NOW())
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

export async function deleteTaskFromNeon(connectionString, taskId) {
  const sql = neon(connectionString.trim());
  await sql`DELETE FROM tasks WHERE id = ${taskId};`;
  return true;
}

export async function syncAllTasksToNeon(connectionString, tasks) {
  await initNeonSchema(connectionString);
  for (const t of tasks) {
    await saveTaskToNeon(connectionString, t);
  }
  return true;
}
