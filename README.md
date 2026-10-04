# AuraTask • Minimalist Multi-Vertical Workflow & Ideation Hub

A minimalist, high-performance workflow and task ecosystem featuring **Neon Serverless Postgres** cloud persistence, **Gemini LLM free direct connectivity**, **QR scanning & code generation**, **voice canonicalization**, and an **ecosystem of shared responsibilities**.

---

## ✨ Highlights & Architecture

### 1. Multi-Vertical Workflow Architecture
- **Flagship Vertical: Ideation Hub**: A 10-stage end-to-end innovation and venture pipeline:
  1. **Idea Generation**: Ideas ingested via hands-free Voice, camera QR scanning, or quick submission.
  2. **Ecosystem Upvoting**: Community members review and vote on promising ideas.
  3. **AI Viability Analysis**: Gemini LLM analyzes top ideas for viability score (0-100), market TAM, competitive moats, and critical risks.
  4. **Workflow Queue (Judges)**: Top 4-5 ideas are automatically routed to the Power User Judges queue for scoping and opportunity creation.
  5. **Crowdsourced Funding Campaign**: Published to live public crowdfunding with interactive backer pledging ($50, $250, $1,000, custom) and funding progress bars.
  6. **Think-Tank Group Refinement**: Top funded ideas are taken to the Think-Tank chamber for strategic pivot, persona definition, and technical breakthrough roadmapping.
  7. **AI Prototyping (Gemini)**: Refined ideas are polished by Gemini into software architecture specs, tech stack blueprints, and MVP wireframes.
  8. **Ecosystem Partner Presentation**: Prototypes are presented to ecosystem partners (Cloud, Payment, Industry alliances) for strategic endorsements and signed LOIs.
  9. **VC Investment Rounds**: Final listed ideas are pitched to venture capitalists for Seed/Series A investment rounds ($1.5M Seed @ $7.5M valuation).
  10. **Build Real Solutions**: Once funded, ideas graduate into real execution, automatically creating canonical tasks dispatched directly into the Neon database!
- **Vertical 2: Daily Tasks**: Minimalist personal & team task management, with checklist steps, date tags, and instant QR sharing.
- **Vertical 3: Career Planner**: AI career trajectory interview, multi-year prediction horizons, and 6-month milestone roadmaps.

### 2. QR Scanning & Barcode Intelligence
- **Camera QR Scanner**: Real-time camera viewfinder with laser scan line, automatic barcode detection (`jsqr` + `BarcodeDetector` API).
- **QR Image Upload**: Drag-and-drop or select screenshots to decode QR codes in browser.
- **QR Code Generator**: 1-click generation and PNG download for any task, idea, or delegate payload.
- **Instant Ingestion**: Decodes canonical task payloads, ideas, and delegation triggers with one tap.

### 3. Voice Instruction & Gemini Canonicalization
- **Ambient Voice Capture**: Hands-free Web Speech API with audio pulse animation.
- **Gemini Task Canonicalizer**: Automatically extracts canonical title, objective, suggested delegate, priority, category, and checklist steps.
- **Shared Responsibilities Roster**: Delegates assigned across ecosystem roles (Idea Proposers, Lead Judges, Crowdfund Strategists, Think-Tank Leads, Rapid Prototypers, Partner Liaisons, VC Investors, Solution Builders).

### 4. Neon Serverless Postgres Backend
- Unified persistence for both canonical tasks (`tasks` table) and Ideation Hub ideas (`ideation_ideas` table) over serverless HTTP drivers with zero cold starts.

## 🚀 Quick Start

### Prerequisites
- Node.js (v18+)

### Installation
```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be running at `http://localhost:3000`.

---

## 🐘 Connecting your Neon Postgres Database

1. Create a free serverless project at [neon.tech](https://neon.tech).
2. Copy your connection string from the Neon Console:
   ```
   postgresql://[user]:[password]@[endpoint].neon.tech/neondb?sslmode=require
   ```
3. In AuraTask, click the **Connect Neon** button in the top navigation bar.
4. Paste your connection string and click **Test Connection**.
5. Click **Init Schema** to initialize the `tasks` table, then click **Sync Local Tasks**.
6. Your tasks are now live in the cloud and synced across devices!

### PostgreSQL Schema
```sql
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

CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at DESC);
```

---

## 🤖 Gemini Free Direct Connectivity Architecture

```
                 ┌──────────────────────────────────────────────┐
                 │          AuraTask AI Engine                   │
                 └───────┬───────────────────────────────┬──────┘
                         │                               │
        ┌────────────────▼────────────────┐    ┌─────────▼──────────────────┐
        │  Chrome Built-in Gemini Nano    │    │  Aura Neural Synthesizer   │
        │  (window.ai.languageModel)      │    │  (Semantic Decomposer)     │
        │  • 100% On-Device               │    │  • Works everywhere        │
        │  • Zero API Keys Needed         │    │  • Zero API Keys Needed    │
        │  • Complete Local Privacy       │    │  • Zero Latency            │
        └─────────────────────────────────┘    └────────────────────────────┘
```

---

## 🛠️ Tech Stack
- **Frontend**: React 19, Vite, Vanilla CSS Design System (Custom properties, Obsidian glassmorphism)
- **Icons**: Lucide Icons
- **Effects**: Canvas Confetti
- **Database Driver**: `@neondatabase/serverless` (Neon Serverless PostgreSQL over HTTP)
- **AI**: Google Chrome Gemini Nano Prompt API + Aura Neural Engine
