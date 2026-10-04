import { neon } from '@neondatabase/serverless';

const NEON_URL = 
  process.env.VITE_NEON_DATABASE_URL || 
  process.env.NEON_DATABASE_URL || 
  'postgresql://neondb_owner:npg_nHlWA34zthqi@ep-silent-wind-b8g41y54-pooler.c-14.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

const sql = neon(NEON_URL);

let schemaInitialized = false;
export async function ensureIdeationSchema() {
  if (schemaInitialized) return;
  try {
    await sql`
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
    schemaInitialized = true;
  } catch (err) {
    console.warn('Ideation schema ensure notice:', err);
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  try {
    await ensureIdeationSchema();
    let parsedBody = {};
    if (req.body) {
      parsedBody = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    }
    const userId = req.query?.userId || parsedBody?.userId || 'guest';

    // 1. GET: Fetch all ideas
    if (req.method === 'GET') {
      const rows = await sql`
        SELECT *
        FROM ideation_ideas
        WHERE user_id = ${userId} OR user_id = 'guest'
        ORDER BY upvotes DESC, created_at DESC;
      `;
      res.status(200).json({ success: true, ideas: rows });
      return;
    }

    // 2. POST: Insert or Upsert Idea
    if (req.method === 'POST') {
      const { idea } = parsedBody;
      if (!idea || !idea.id || !idea.title) {
        res.status(400).json({ error: 'Idea with id and title is required' });
        return;
      }

      await sql`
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

      res.status(200).json({ success: true });
      return;
    }

    // 3. DELETE: Delete an idea
    if (req.method === 'DELETE') {
      const id = req.query?.id || parsedBody?.id;
      if (!id) {
        res.status(400).json({ error: 'Idea ID required' });
        return;
      }
      await sql`DELETE FROM ideation_ideas WHERE id = ${id};`;
      res.status(200).json({ success: true });
      return;
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API /api/ideation error:', err);
    res.status(500).json({ error: err.message || 'Database error' });
  }
}
