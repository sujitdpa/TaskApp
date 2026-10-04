import { neon } from '@neondatabase/serverless';

const NEON_URL = 
  process.env.VITE_NEON_DATABASE_URL || 
  process.env.NEON_DATABASE_URL || 
  'postgresql://neondb_owner:npg_nHlWA34zthqi@ep-silent-wind-b8g41y54-pooler.c-14.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

const sql = neon(NEON_URL);

let schemaInitialized = false;
async function ensureSchema() {
  if (schemaInitialized) return;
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
    await sql`ALTER TABLE tasks ADD COLUMN IF NOT EXISTS user_id VARCHAR(128) DEFAULT 'guest';`;
    await sql`ALTER TABLE tasks ADD COLUMN IF NOT EXISTS note TEXT;`;
    await sql`ALTER TABLE tasks ADD COLUMN IF NOT EXISTS completed BOOLEAN DEFAULT FALSE;`;
    await sql`ALTER TABLE tasks ADD COLUMN IF NOT EXISTS steps JSONB DEFAULT '[]'::jsonb;`;
    await sql`ALTER TABLE tasks ADD COLUMN IF NOT EXISTS due_date VARCHAR(64);`;
    await sql`ALTER TABLE tasks ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();`;
    await sql`ALTER TABLE tasks ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();`;
    schemaInitialized = true;
  } catch (schemaErr) {
    console.warn('Schema ensure notice:', schemaErr);
  }
}

export default async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  try {
    await ensureSchema();
    let parsedBody = {};
    if (req.body) {
      parsedBody = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    }
    const userId = req.query?.userId || parsedBody?.userId || 'guest';

    // 1. GET: Fetch all tasks
    if (req.method === 'GET') {
      const rows = await sql`
        SELECT id, user_id as "userId", title, note, completed, due_date as "dueDate", steps, created_at as "createdAt"
        FROM tasks
        WHERE user_id = ${userId} OR user_id = 'guest'
        ORDER BY created_at DESC;
      `;
      const tasks = rows.map(r => ({
        id: r.id,
        userId: r.userId || userId,
        title: r.title,
        note: r.note || '',
        completed: Boolean(r.completed),
        dueDate: r.dueDate || '',
        steps: Array.isArray(r.steps) ? r.steps : (typeof r.steps === 'string' ? JSON.parse(r.steps) : []),
        createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString()
      }));
      res.status(200).json({ success: true, tasks });
      return;
    }

    // 2. POST: Insert or Upsert a task
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const { task } = body || {};
      if (!task || !task.id || !task.title) {
        res.status(400).json({ error: 'Task data is required' });
        return;
      }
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
      res.status(200).json({ success: true });
      return;
    }

    // 3. PATCH: Toggle complete
    if (req.method === 'PATCH') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const { id, completed } = body || {};
      if (!id) {
        res.status(400).json({ error: 'Task ID is required' });
        return;
      }

      await sql`
        UPDATE tasks 
        SET completed = ${Boolean(completed)}, updated_at = NOW() 
        WHERE id = ${id};
      `;
      res.status(200).json({ success: true });
      return;
    }

    // 4. DELETE: Delete a task
    if (req.method === 'DELETE') {
      const id = req.query?.id;
      if (!id) {
        res.status(400).json({ error: 'Task ID is required' });
        return;
      }
      await sql`DELETE FROM tasks WHERE id = ${id};`;
      res.status(200).json({ success: true });
      return;
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API /api/tasks error:', err);
    res.status(500).json({ error: err.message || 'Database error' });
  }
}
