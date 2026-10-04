# AuraTask • Minimalist AI Task Management & Neon Postgres

A minimalist, high-performance task management application featuring **Neon Serverless Postgres** cloud database persistence and **Gemini LLM free direct connectivity** with intelligent AI features—**without requiring any API keys**.

![AuraTask Preview](https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop)

---

## ✨ Highlights & Features

### 1. Minimalist & Modern Glassmorphic Design
- **Obsidian Dark Theme**: Deep obsidian background with subtle violet, cyan, and neon accents.
- **Micro-Animations & Confetti**: Smooth state transitions, celebratory particle confetti on task completion, and interactive pulse badges.
- **Multiple Views**:
  - **List View**: Grouped active tasks, expandable subtask checklists, and collapsible completed archive.
  - **Kanban Board**: Drag/advance cards across *To Do*, *In Progress*, *Review*, and *Completed* lanes.
  - **Eisenhower Priority Matrix**: 4-quadrant urgency & importance grid (Do First, Schedule, Delegate, Eliminate).
  - **AI Insights & Analytics**: Real-time velocity metrics, category distribution, and daily AI briefings.
- **Natural Language Quick-Add**: Type e.g., `"Fix auth session timeout urgent by Friday #security ~45m"` to automatically parse Title, Priority, Due Date, Category, and Estimated Minutes.

### 2. Neon Serverless Postgres Cloud Backend
- **Direct HTTP Query Driver**: Uses `@neondatabase/serverless` to query Neon Postgres over HTTP with zero cold starts.
- **Database Connection Center**:
  - Input field for your Neon Postgres connection string (`postgresql://...`).
  - **Test Connection**: Instant verification with live server timestamp and version.
  - **Auto Schema Provisioning**: 1-click execution of `CREATE TABLE IF NOT EXISTS tasks (...)`.
  - **Seamless Migration**: Sync local tasks into Neon Postgres with 1 click.
  - **Offline-First Resilience**: Gracefully falls back to local storage if offline or disconnected, and auto-syncs when online.

### 3. Gemini LLM Free Direct Connectivity (No API Key Required)
- **Chrome Built-in Gemini Nano**: Directly taps into Google's on-device AI via the W3C Prompt API (`window.ai.languageModel`). Runs 100% on-device, zero API key, zero network latency, and complete privacy.
- **Aura Neural Semantic Synthesizer**: Built-in client-side NLP and semantic engine that works out of the box in every browser with zero configuration:
  - **AI Task Decomposition**: Breaks complex tasks into 3–6 actionable, sequenced subtasks.
  - **AI Task Polish**: Generates structured Objectives, Definition of Done, and Acceptance Criteria.
  - **AI Copilot Drawer**: Interactive assistant answering "What should I focus on next?", generating daily standup summaries, or planning sprints.
  - **Optional Custom API Key**: Support for Google AI Studio Gemini API keys if the user ever chooses to connect one, but strictly optional.

---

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
