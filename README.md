<div align="center">

<img src="docs/screenshots/banner.jpg" alt="Axiom — Interactive STEM & 3D Socratic Labs" width="100%" />

### Interactive Visual STEM Learning Platform, 3D WebGL Mascot & Hardened Cloud Persistence

[![Stack](https://img.shields.io/badge/Frontend-React_19_+_Three.js_+_Motion-3b66ff?style=for-the-badge)](#architecture-overview)
[![Backend](https://img.shields.io/badge/Backend-Express_+_Gemini_AI_%26_TTS-10b981?style=for-the-badge)](#ai-tutor--voice-synthesis-api-serverts)
[![Database](https://img.shields.io/badge/Security-Hardened_Firestore_Rules-ddb568?style=for-the-badge)](#security--persistence-architecture)
[![License](https://img.shields.io/badge/License-MIT-64748b?style=for-the-badge)](LICENSE)

*Master mathematics, logic circuits, computer science, probability, Python, physics, and graph theory through interactive manipulation labs, daily sprints, and a Socratic 3D voice tutor.*

</div>

---

## Interface & Interactive Labs Preview

| Focus Home & 3D Mascot Tutor | Topics Catalog & Path Directory |
| :---: | :---: |
| <img src="docs/screenshots/01-home-dashboard.png" alt="Focus Home Dashboard with 3D Axiom Mascot" width="100%" /> | <img src="docs/screenshots/02-courses-directory.png" alt="Topics Directory and Interactive Course Filters" width="100%" /> |
| **Equilibrium Balance Interactive Lab** | **Progress Analytics & Weekly Summary** |
| <img src="docs/screenshots/03-interactive-lab.png" alt="Interactive Fulcrum Balance Equation Lab" width="100%" /> | <img src="docs/screenshots/04-progress-dashboard.png" alt="Weekly Summary Banner and Progress Charts" width="100%" /> |

---

## Architecture Overview

**Axiom** (`NIGHTMARE-personal/Axioum`) combines interactive DOM/Canvas/SVG STEM laboratories with a WebGL 3D mascot (`Mascot3D.tsx`), client-side progression and streak calculations (`progressEngine.ts`), hardened Firebase Authentication + Cloud Firestore synchronization (`firestore.rules`), and an Express AI runtime (`server.ts`) driving structured Socratic guidance and natural text-to-speech.

```text
src/
├── components/
│   ├── labs/
│   │   ├── InteractiveStage.tsx          # Unified step feedback & interactive puzzle orchestrator
│   │   ├── BinaryRegisterLab.tsx         # Bitwise 2ⁿ toggle register sandbox
│   │   ├── LinearBalanceLab.tsx          # Physical fulcrum beam & linear slope solver
│   │   ├── LogicCircuitLab.tsx           # Interactive AND / NOT / XOR / NAND signal propagation simulator
│   │   ├── ShortestPathLab.tsx           # Weighted graph relaxation & Dijkstra pathfinder canvas
│   │   ├── SortingAndProbabilityLabs.tsx # Swap-bounded sorting & urn sampling frequency engine
│   │   └── ConceptCheckLab.tsx           # Diagnostic conceptual checks with geometric diagrams
│   ├── HomeView.tsx                      # Focus dashboard, floating chapter carousel & tutor chat
│   ├── CoursesView.tsx                   # Topic directory, difficulty filter & starred shelf
│   ├── CourseGameboardView.tsx           # Stepping-stone progression map with level checkpoints
│   ├── LessonPlayer.tsx                  # Full-focus lesson workspace with glossary & audio chimes
│   ├── LessonScratchpad.tsx              # Multi-ink canvas overlay for scratch equations & diagrams
│   ├── LessonTutorSidebar.tsx            # Contextual Socratic tutor dock with amplitude-synced TTS
│   ├── Mascot3D.tsx                      # Interactive Three.js WebGL 3D mascot tracking pointer & audio
│   ├── ProgressDashboardView.tsx         # Rolling analytics, problems-solved charts & strength badges
│   ├── LeaguesView.tsx                   # Weekly Bronze → Obsidian XP leaderboard
│   └── SettingsView.tsx                  # [data-theme] switch, sound toggle, motion & voice selector
├── data/
│   ├── curriculum.ts                     # 7 multi-lesson STEM tracks & daily challenges
│   └── glossary.ts                       # Contextual symbol & concept reference definitions
├── services/
│   ├── firebase.ts                       # Firebase Auth + Firestore synchronization adapter
│   └── tutorClient.ts                    # Client API wrapper + Web Audio voice playback scheduler
├── utils/
│   ├── interactiveEngine.ts              # Deterministic step verification logic
│   ├── progressEngine.ts                 # XP, streak freezes & mastery aggregation
│   ├── preferencesStore.ts               # Theme, reduced-motion, SFX & tutor preferences store
│   └── soundEngine.ts                    # Zero-dependency procedural Web Audio marimba chimes
├── firestore.rules & security_spec.md    # Strict tenant isolation & schema boundary rules
└── server.ts                             # Express server + Gemini AI Tutor & TTS endpoints
```

---

## Seven Interactive STEM Tracks (`src/data/curriculum.ts`)

| Course Track | Focus Domain | Core Interactive Labs |
| :--- | :--- | :--- |
| **Math Foundations** | Fractions, Linear Equations, Negatives, Percents, Modulo | Physical Fulcrum Balance Scale, Coordinate Slope Lab, Urn Proportions |
| **Data Analysis** | Visual Distributions, Probability, Clustering, Regression, Bayes | Median/Outlier Swapper, Independent/Dependent Urns, Linear Trend Fitter |
| **Science** | Kinematics, Forces & Torque, Digital Circuits, Quantum Bits | Series Switch Circuit, Torque Counterweight Lab, Qubit Basis Encoder |
| **Programming & CS** | Binary Representation, Sorting Bounds, Shortest Paths | Bitwise Register Lab, Swap-Bounded Array Sort, Dijkstra Path Lab |
| **Python** | Boolean Guards, Slice Indexing, In-Place Swaps, Bitmasks | Interactive Trace & Concept Verification Puzzles |
| **Technology** | Boolean Gates, Parity Cascades, Half-Adders, NAND Completeness | Live Interactive Logic Gate & Signal Flow Simulator |
| **Mind-Bending Math** | Weighted Graph Theory, Spanning Trees, Infinite Cardinality | Optimal Freight Corridor & Graph Edge Invariants |

---

## Security & Persistence Architecture

Cloud synchronization is governed by strict Cloud Firestore invariants documented in [`security_spec.md`](security_spec.md) and enforced in [`firestore.rules`](firestore.rules) with automated schema boundary checks (`firestore.rules.test.ts`):

- **Strict Owner Isolation**: All learner profiles (`/users/{userId}`) and subcollections (`lessonProgress`, `dailyCompletions`, `activityLog`) require authenticated email verification (`request.auth.uid == userId && email_verified == true`).
- **Adversarial Field Rejection**: Enforces exact key allowlists, enum bounds, regex ID validation (`^[a-zA-Z0-9_\-]+$`), server-timestamp locking (`request.time`), and append-only immutability on `dailyCompletions` and `activityLog`.
- **Resilient Offline Mode**: Progress and preferences persist cleanly in local state whenever Firebase credentials or network connectivity are absent.

---

## AI Tutor & Voice Synthesis API (`server.ts`)

| Endpoint | Function | Capability |
| :--- | :--- | :--- |
| `POST /api/tutor/chat` | Socratic STEM Tutor | Structured JSON schema (`reply`, `followUpChips`, `recommendedCourseId`, `recommendedLessonId`) via `@google/genai` with automatic fast-model failover |
| `POST /api/tutor/tts` | Natural Voice Synthesis | Spoken WAV audio synthesis (`Kore`, `Puck`, `Fenrir`, `Zephyr`, `Charon`) driving real-time `Mascot3D` expression & mouth amplitude |

---

## Local Setup & Verification

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Set GEMINI_API_KEY inside .env to enable AI Tutor & TTS endpoints

# 3. Typecheck and build production bundle
npm run lint
npm run build

# 4. Run full-stack Express + Vite server
npm run dev
```

<div align="center">

<sub>Engineered by <b>NIGHTMARE</b> &bull; Built under <b>NIGHTMARE-PROJECTS</b> &bull; MIT Licensed</sub>

</div>
