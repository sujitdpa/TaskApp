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
 * Ensure Ideation table exists in Neon
 */
let ideationTableEnsured = false;
export async function ensureIdeationTable() {
  if (ideationTableEnsured) return true;
  try {
    await directSql`
      CREATE TABLE IF NOT EXISTS ideation_ideas (
        id VARCHAR(64) PRIMARY KEY,
        user_id VARCHAR(128) DEFAULT 'guest',
        title VARCHAR(255) NOT NULL,
        problem TEXT,
        solution TEXT,
        category VARCHAR(64) DEFAULT 'General',
        stage VARCHAR(64) DEFAULT 'ideation',
        upvotes INT DEFAULT 1,
        voters JSONB DEFAULT '[]'::jsonb,
        delegate JSONB DEFAULT '{}'::jsonb,
        ai_analysis JSONB DEFAULT '{}'::jsonb,
        judge_evaluation JSONB DEFAULT '{}'::jsonb,
        crowdfunding JSONB DEFAULT '{"target":25000,"raised":0,"backers":0,"status":"draft"}'::jsonb,
        think_tank JSONB DEFAULT '{}'::jsonb,
        prototype JSONB DEFAULT '{}'::jsonb,
        partner_presentation JSONB DEFAULT '{}'::jsonb,
        vc_round JSONB DEFAULT '{"target":1500000,"raised":0,"valuation":7500000,"status":"preparing"}'::jsonb,
        solution_tasks JSONB DEFAULT '[]'::jsonb,
        qr_code TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `;
    ideationTableEnsured = true;
    return true;
  } catch (err) {
    console.warn('Neon ensure ideation table notice:', err);
    return false;
  }
}

/**
 * Fetch all Ideation Hub ideas from Neon
 */
export async function fetchIdeasFromNeon(userId = 'guest') {
  // 1. Try API
  try {
    const res = await fetch(`/api/ideation?userId=${encodeURIComponent(userId)}`);
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.ideas)) {
        return data.ideas.map(formatIdeaFromRow);
      }
    }
  } catch (apiErr) {
    console.warn('API route /api/ideation notice, falling back to direct Neon driver:', apiErr);
  }

  // 2. Direct driver fallback
  try {
    await ensureIdeationTable();
    const rows = await directSql`
      SELECT *
      FROM ideation_ideas
      WHERE user_id = ${userId} OR user_id = 'guest'
      ORDER BY upvotes DESC, created_at DESC;
    `;
    return rows.map(formatIdeaFromRow);
  } catch (directErr) {
    console.error('Direct Neon fetch ideas error:', directErr);
    throw directErr;
  }
}

function parseJsonField(val, fallback) {
  if (!val) return fallback;
  if (typeof val === 'object') return val;
  try {
    return JSON.parse(val);
  } catch (e) {
    return fallback;
  }
}

function formatIdeaFromRow(r) {
  return {
    id: r.id,
    userId: r.user_id || 'guest',
    title: r.title,
    problem: r.problem || '',
    solution: r.solution || '',
    category: r.category || 'General',
    stage: r.stage || 'ideation',
    upvotes: Number(r.upvotes) || 1,
    voters: parseJsonField(r.voters, []),
    delegate: parseJsonField(r.delegate, {
      name: 'Ecosystem Shared',
      role: 'Idea Proposer',
      avatar: '💡',
      email: 'ecosystem@auratask.io'
    }),
    aiAnalysis: parseJsonField(r.ai_analysis, null),
    judgeEvaluation: parseJsonField(r.judge_evaluation, null),
    crowdfunding: parseJsonField(r.crowdfunding, {
      target: 25000,
      raised: 0,
      backers: 0,
      status: 'draft'
    }),
    thinkTank: parseJsonField(r.think_tank, null),
    prototype: parseJsonField(r.prototype, null),
    partnerPresentation: parseJsonField(r.partner_presentation, null),
    vcRound: parseJsonField(r.vc_round, {
      target: 1500000,
      raised: 0,
      valuation: 7500000,
      status: 'preparing'
    }),
    solutionTasks: parseJsonField(r.solution_tasks, []),
    qrCode: r.qr_code || '',
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString()
  };
}

/**
 * Save / Upsert Idea directly into Neon Postgres
 */
export async function saveIdeaToNeon(idea, userId = 'guest') {
  // 1. Try API
  try {
    const res = await fetch('/api/ideation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idea, userId })
    });
    if (res.ok) return true;
  } catch (apiErr) {
    console.warn('API /api/ideation save notice, attempting direct driver:', apiErr);
  }

  // 2. Direct driver fallback
  try {
    await ensureIdeationTable();
    await directSql`
      INSERT INTO ideation_ideas (
        id, user_id, title, problem, solution, category, stage, upvotes,
        voters, delegate, ai_analysis, judge_evaluation, crowdfunding,
        think_tank, prototype, partner_presentation, vc_round, solution_tasks,
        qr_code, updated_at
      )
      VALUES (
        ${idea.id},
        ${userId},
        ${idea.title},
        ${idea.problem || ''},
        ${idea.solution || ''},
        ${idea.category || 'General'},
        ${idea.stage || 'ideation'},
        ${idea.upvotes || 1},
        ${JSON.stringify(idea.voters || [])}::jsonb,
        ${JSON.stringify(idea.delegate || {})}::jsonb,
        ${JSON.stringify(idea.aiAnalysis || {})}::jsonb,
        ${JSON.stringify(idea.judgeEvaluation || {})}::jsonb,
        ${JSON.stringify(idea.crowdfunding || { target: 25000, raised: 0, backers: 0, status: 'draft' })}::jsonb,
        ${JSON.stringify(idea.thinkTank || {})}::jsonb,
        ${JSON.stringify(idea.prototype || {})}::jsonb,
        ${JSON.stringify(idea.partnerPresentation || {})}::jsonb,
        ${JSON.stringify(idea.vcRound || { target: 1500000, raised: 0, valuation: 7500000, status: 'preparing' })}::jsonb,
        ${JSON.stringify(idea.solutionTasks || [])}::jsonb,
        ${idea.qrCode || ''},
        NOW()
      )
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        problem = EXCLUDED.problem,
        solution = EXCLUDED.solution,
        category = EXCLUDED.category,
        stage = EXCLUDED.stage,
        upvotes = EXCLUDED.upvotes,
        voters = EXCLUDED.voters,
        delegate = EXCLUDED.delegate,
        ai_analysis = EXCLUDED.ai_analysis,
        judge_evaluation = EXCLUDED.judge_evaluation,
        crowdfunding = EXCLUDED.crowdfunding,
        think_tank = EXCLUDED.think_tank,
        prototype = EXCLUDED.prototype,
        partner_presentation = EXCLUDED.partner_presentation,
        vc_round = EXCLUDED.vc_round,
        solution_tasks = EXCLUDED.solution_tasks,
        qr_code = EXCLUDED.qr_code,
        updated_at = NOW();
    `;
    return true;
  } catch (directErr) {
    console.error('Direct Neon save idea error:', directErr);
    throw directErr;
  }
}

/**
 * Delete Idea from Neon
 */
export async function deleteIdeaFromNeon(ideaId) {
  try {
    const res = await fetch(`/api/ideation?id=${encodeURIComponent(ideaId)}`, {
      method: 'DELETE'
    });
    if (res.ok) return true;
  } catch (apiErr) {
    console.warn('API /api/ideation delete notice, attempting direct driver:', apiErr);
  }

  await directSql`DELETE FROM ideation_ideas WHERE id = ${ideaId};`;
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

