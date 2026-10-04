import { neon } from '@neondatabase/serverless';

const url = 'postgresql://neondb_owner:npg_nHlWA34zthqi@ep-silent-wind-b8g41y54-pooler.c-14.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

async function migrate() {
  try {
    const sql = neon(url);
    console.log('Connecting to Neon to inspect and migrate schema...');

    // 1. Inspect existing columns
    const cols = await sql`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'tasks';
    `;
    console.log('Existing columns:', cols.map(c => c.column_name));

    // 2. Add any missing columns
    await sql`ALTER TABLE tasks ADD COLUMN IF NOT EXISTS user_id VARCHAR(128) DEFAULT 'guest';`;
    await sql`ALTER TABLE tasks ADD COLUMN IF NOT EXISTS note TEXT;`;
    await sql`ALTER TABLE tasks ADD COLUMN IF NOT EXISTS completed BOOLEAN DEFAULT FALSE;`;
    await sql`ALTER TABLE tasks ADD COLUMN IF NOT EXISTS steps JSONB DEFAULT '[]'::jsonb;`;
    await sql`ALTER TABLE tasks ADD COLUMN IF NOT EXISTS due_date VARCHAR(64);`;

    // If 'status' exists, sync 'completed' from status
    const colNames = cols.map(c => c.column_name);
    if (colNames.includes('status')) {
      await sql`UPDATE tasks SET completed = TRUE WHERE status = 'completed';`;
    }

    console.log('SUCCESS: All columns migrated cleanly in Neon Postgres!');

    const updatedCols = await sql`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'tasks';
    `;
    console.log('Updated columns in Neon:', updatedCols.map(c => c.column_name));

    const rows = await sql`SELECT * FROM tasks LIMIT 3;`;
    console.log('Sample rows from Neon:', rows);
  } catch (err) {
    console.error('Migration error:', err);
  }
}

migrate();
