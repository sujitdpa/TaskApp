import { neon } from '@neondatabase/serverless';

const LOCAL_STORAGE_KEY = 'auratask_tasks_v1';
const NEON_CONFIG_KEY = 'auratask_neon_connection_v1';

// Default starter tasks to populate new instances
export const DEFAULT_TASKS = [
  {
    id: 'task-1',
    title: 'Connect Neon Postgres database',
    description: 'Paste your Neon Serverless connection string in Database Settings to sync data across all devices with instant branching.',
    status: 'in_progress',
    priority: 'high',
    category: 'Database',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    estimatedMinutes: 15,
    subtasks: [
      { id: 'sub-1', title: 'Open Neon console and create free project', completed: true },
      { id: 'sub-2', title: 'Copy pooled connection string', completed: true },
      { id: 'sub-3', title: 'Paste into AuraTask settings & test connection', completed: false }
    ],
    aiInsights: {
      suggestedPriority: 'High',
      reasoning: 'Critical setup step to enable cloud persistence and real-time syncing.'
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'task-2',
    title: 'Experience Gemini LLM free direct connectivity',
    description: 'Use the built-in Gemini AI features: auto-decompose complex tasks, synthesize smart summaries, and generate action checklists without any API keys.',
    status: 'todo',
    priority: 'urgent',
    category: 'AI & Automation',
    dueDate: new Date(Date.now() + 172800000).toISOString().split('T')[0],
    estimatedMinutes: 20,
    subtasks: [
      { id: 'sub-4', title: 'Click "Break Down with AI" on any task', completed: false },
      { id: 'sub-5', title: 'Try Natural Language Quick Add: "fix bug by tomorrow #dev"', completed: false },
      { id: 'sub-6', title: 'Open AI Copilot to generate daily briefing', completed: false }
    ],
    aiInsights: {
      suggestedPriority: 'Urgent',
      reasoning: 'Unlocks rapid task creation and intelligent subtask scheduling.'
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'task-3',
    title: 'Ship minimalist UI & Eisenhower Matrix view',
    description: 'Review the high-performance minimalist interface, toggle dark/light theme, and organize tasks by urgency and importance.',
    status: 'completed',
    priority: 'medium',
    category: 'Design',
    dueDate: new Date().toISOString().split('T')[0],
    estimatedMinutes: 45,
    subtasks: [
      { id: 'sub-7', title: 'Design dark glassmorphic design system', completed: true },
      { id: 'sub-8', title: 'Add Kanban, List, and Eisenhower Matrix views', completed: true },
      { id: 'sub-9', title: 'Add keyboard navigation and quick filters', completed: true }
    ],
    aiInsights: {
      suggestedPriority: 'Medium',
      reasoning: 'Core interface scaffolding completed and verified.'
    },
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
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
    console.error('Failed to save Neon URL to localStorage', e);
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
    console.error('Error reading tasks from localStorage', e);
    return DEFAULT_TASKS;
  }
}

export function saveLocalTasks(tasks) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.error('Error saving tasks to localStorage', e);
  }
}

/**
 * Test Neon Postgres database connection
 */
export async function testNeonConnection(connectionString) {
  if (!connectionString || !connectionString.trim()) {
    throw new Error('Connection string cannot be empty.');
  }

  const cleanUrl = connectionString.trim();
  try {
    const sql = neon(cleanUrl);
    const result = await sql`SELECT 1 as connected, NOW() as server_time, version() as pg_version;`;
    if (result && result.length > 0) {
      return {
        success: true,
        serverTime: result[0].server_time,
        version: result[0].pg_version
      };
    }
    throw new Error('No response returned from Neon database.');
  } catch (error) {
    console.error('Neon connection test failed:', error);
    throw new Error(error.message || 'Failed to connect to Neon database.');
  }
}

/**
 * Initialize / Migrate the tasks table schema in Neon Postgres
 */
export async function initNeonSchema(connectionString) {
  const sql = neon(connectionString.trim());
  await sql`
    CREATE TABLE IF NOT EXISTS tasks (
      id VARCHAR(64) PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      status VARCHAR(32) DEFAULT 'todo',
      priority VARCHAR(32) DEFAULT 'medium',
      category VARCHAR(64) DEFAULT 'General',
      due_date VARCHAR(64),
      estimated_minutes INT DEFAULT 30,
      subtasks JSONB DEFAULT '[]'::jsonb,
      ai_insights JSONB DEFAULT '{}'::jsonb,
      completed_at TIMESTAMP WITH TIME ZONE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `;
  return true;
}

/**
 * Fetch all tasks from Neon Postgres
 */
export async function fetchTasksFromNeon(connectionString) {
  const sql = neon(connectionString.trim());
  const rows = await sql`
    SELECT 
      id, 
      title, 
      description, 
      status, 
      priority, 
      category, 
      due_date as "dueDate", 
      estimated_minutes as "estimatedMinutes", 
      subtasks, 
      ai_insights as "aiInsights", 
      completed_at as "completedAt", 
      created_at as "createdAt", 
      updated_at as "updatedAt"
    FROM tasks
    ORDER BY created_at DESC;
  `;

  return rows.map(r => ({
    id: r.id,
    title: r.title,
    description: r.description || '',
    status: r.status || 'todo',
    priority: r.priority || 'medium',
    category: r.category || 'General',
    dueDate: r.dueDate || '',
    estimatedMinutes: r.estimatedMinutes || 0,
    subtasks: Array.isArray(r.subtasks) ? r.subtasks : (typeof r.subtasks === 'string' ? JSON.parse(r.subtasks) : []),
    aiInsights: r.aiInsights || {},
    completedAt: r.completedAt ? new Date(r.completedAt).toISOString() : null,
    createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: r.updatedAt ? new Date(r.updatedAt).toISOString() : new Date().toISOString(),
  }));
}

/**
 * Upsert a task into Neon Postgres
 */
export async function saveTaskToNeon(connectionString, task) {
  const sql = neon(connectionString.trim());
  const subtasksJson = JSON.stringify(task.subtasks || []);
  const aiInsightsJson = JSON.stringify(task.aiInsights || {});

  await sql`
    INSERT INTO tasks (
      id, title, description, status, priority, category,
      due_date, estimated_minutes, subtasks, ai_insights,
      completed_at, created_at, updated_at
    ) VALUES (
      ${task.id}, 
      ${task.title}, 
      ${task.description || ''}, 
      ${task.status || 'todo'}, 
      ${task.priority || 'medium'}, 
      ${task.category || 'General'},
      ${task.dueDate || null}, 
      ${task.estimatedMinutes || 30}, 
      ${subtasksJson}::jsonb, 
      ${aiInsightsJson}::jsonb,
      ${task.completedAt ? new Date(task.completedAt) : null}, 
      ${task.createdAt ? new Date(task.createdAt) : new Date()}, 
      NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      title = EXCLUDED.title,
      description = EXCLUDED.description,
      status = EXCLUDED.status,
      priority = EXCLUDED.priority,
      category = EXCLUDED.category,
      due_date = EXCLUDED.due_date,
      estimated_minutes = EXCLUDED.estimated_minutes,
      subtasks = EXCLUDED.subtasks,
      ai_insights = EXCLUDED.ai_insights,
      completed_at = EXCLUDED.completed_at,
      updated_at = NOW();
  `;
  return true;
}

/**
 * Delete a task from Neon Postgres
 */
export async function deleteTaskFromNeon(connectionString, taskId) {
  const sql = neon(connectionString.trim());
  await sql`DELETE FROM tasks WHERE id = ${taskId};`;
  return true;
}

/**
 * Batch upload / sync all local tasks to Neon Postgres
 */
export async function syncAllTasksToNeon(connectionString, tasks) {
  await initNeonSchema(connectionString);
  for (const task of tasks) {
    await saveTaskToNeon(connectionString, task);
  }
  return true;
}

export const DDL_SCHEMA_SQL = `-- AuraTask Schema for Neon Serverless Postgres
CREATE TABLE IF NOT EXISTS tasks (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(32) DEFAULT 'todo',
  priority VARCHAR(32) DEFAULT 'medium',
  category VARCHAR(64) DEFAULT 'General',
  due_date VARCHAR(64),
  estimated_minutes INT DEFAULT 30,
  subtasks JSONB DEFAULT '[]'::jsonb,
  ai_insights JSONB DEFAULT '{}'::jsonb,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for high speed filtering by status & priority
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at DESC);`;
