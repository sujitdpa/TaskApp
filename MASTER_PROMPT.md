# MASTER PROMPT: Minimalist Workflow App & Shared Responsibilities Ecosystem

> **Target Platform**: Antigravity IDE / Agentic Pair Programmer  
> **Architecture**: Reactive Web App (Vite + React 19 + Vanilla CSS Design System)  
> **Cloud Database**: Neon Serverless PostgreSQL (Dual-tier Serverless API & Direct Browser Driver)  
> **AI Engine**: Gemini Generative LLM (On-device Chrome W3C `ai.languageModel` + Free Direct Cloud Endpoint + Smart Local Fallback, Zero API Keys Required)  
> **Core Modalities**: Camera/Image QR Scanning & Code Generation, Ambient Voice Ingestion, Shared Responsibility Delegation

---

## 1. System Vision & Objective

Build a sleek, minimalist workflow application inspired by the design philosophy of **Things 3**, **Apple Reminders**, and **Linear**, adhering to the existing architectural design of the Task App. The app features **Neon Serverless PostgreSQL** persistence and **Gemini LLM** intelligence without requiring mandatory API keys.

The core differentiator is an **Ecosystem of Shared Responsibilities** where ambient voice instructions or camera QR scans are converted into **Canonical Tasks** with automated subtasks and dispatched to specialized ecosystem delegates.

The application supports two core verticals:
1. **Vertical 1: Daily Tasks**: Minimalist personal & team task management, sub-step checklists, 1-tap delete, celebration confetti, priority tags, and instant QR sharing.
2. **Vertical 2: Career Planner**: Interactive AI interview ("Grill-Me"), multi-year prediction horizons, 3 distinct career destinations, and 6-month milestone roadmaps with monthly actionable subtasks.

---

## 2. Core Modalities & Ecosystem Roles

### The Ecosystem Delegate Roles
1. ⚖️ **Elena Rostova**: Lead Coordinator & Feasibility Lead
2. 💰 **Marcus Chen**: Campaign & Community Strategist
3. 🧠 **Dr. Aris Thorne**: Systems Thinker & Architect
4. 🤖 **Sofia Valenti**: AI Prototype & System Architect
5. 🤝 **David O'Connor**: Ecosystem Partner Liaison
6. 💼 **Kavita Patel**: Growth & Strategy Partner
7. 🛠️ **Leo Takahashi**: Principal Solution Builder
8. ⚡ **Ecosystem Contributor / You**: Active Innovator & Delegate

---

## 3. Database Schema (Neon Serverless PostgreSQL)

Create the primary table in Neon Postgres with dual-tier support (Vite middleware serverless routes + direct browser client fallback):

```sql
-- Tasks Table (Canonical Personal & Execution Tasks)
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

CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_completed ON tasks(completed);
```

---

## 4. Gemini Direct Connectivity Architecture

1. **Zero Mandatory API Keys**:
   - First, checks `window.ai.languageModel` (Chrome Built-in AI).
   - Second, falls back to direct free Gemini endpoints.
   - Third, provides heuristic task canonicalization so the app always functions even offline.
2. **Canonical Task Processing**:
   - Ingests spoken or typed unstructured instructions.
   - Extracts:
     - Imperative Canonical Title
     - Objective & Deliverable
     - Suggested Delegate & Avatar
     - Priority & Category
     - Actionable Subtask Checklist (3-5 steps)

---

## 5. QR Code Scanning & Generation

1. **Real-time Camera Viewfinder**:
   - HTML5 video stream using `getUserMedia({ video: { facingMode: 'environment' } })`.
   - Continuous frame analysis using `jsqr` and native `BarcodeDetector` when available.
2. **File & Drag-and-Drop Ingestion**:
   - Allows users to upload or paste QR code screenshots.
3. **Interactive Generator**:
   - Generates high-contrast QR codes for any task with 1-click PNG download.

---

## 6. Directory Structure

```
├── api/
│   └── tasks.js                   # Serverless handler for /api/tasks
├── src/
│   ├── App.jsx                    # Root application component & mode switcher
│   ├── index.css                  # Apple/Things 3 design system & animations
│   ├── main.jsx                   # Entry point
│   ├── components/
│   │   ├── TaskItem.jsx           # Task card with subtasks & quick actions
│   │   ├── CareerPlannerView.jsx  # AI career roadmap & interview UI
│   │   ├── QRScannerModal.jsx     # Live camera viewfinder & image decoder
│   │   ├── QRGeneratorModal.jsx   # QR code visualizer & exporter
│   │   ├── VoiceCanonicalDrawer.jsx# Ambient voice recording & AI canonicalizer
│   │   ├── DelegateModal.jsx      # Shared responsibility delegate picker
│   │   ├── SettingsModal.jsx      # Theme & connection settings
│   │   └── GoogleAuthButton.jsx   # Google authentication widget
│   └── services/
│       ├── neonService.js         # Neon Postgres serverless client
│       ├── geminiService.js       # Gemini AI canonicalizer & career engine
│       ├── qrService.js           # QR encoding, decoding & payload formatters
│       ├── voiceService.js        # Web Speech API wrapper
│       ├── authService.js         # Google Auth state manager
│       └── delegates.js           # Shared responsibilities delegate registry
└── vite.config.js                 # Vite configuration with API middleware
```
