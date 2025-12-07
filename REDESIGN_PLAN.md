# EduVid Creator v2.0 - Agentic Redesign Plan

## Overview

Transform the current form-based workflow into a **professional video production studio** with AI assistance, canvas-based storyboarding, and linear editing capabilities.

---

## Core Design Principles

1. **Agentic AI** - AI makes decisions, suggests improvements, handles transitions
2. **Visual-First** - Canvas storyboard as the primary workspace
3. **Conversational** - Chat sidebar for all interactions
4. **Professional** - Linear timeline editor like Premiere/After Effects
5. **Seamless** - AI ensures visual continuity between scenes
6. **Cost-Aware** - Show projected costs before generation
7. **Luxurious & Magical** - Premium feel, clean, sophisticated, modern

---

## Design System: Premium & Magical

### Visual Inspiration
- **Linear** - Clean, minimal, purposeful animations
- **Vercel** - Dark elegance, subtle gradients
- **Raycast** - Smooth micro-interactions, command palette feel
- **Arc Browser** - Playful yet sophisticated
- **Stripe** - Refined typography, attention to detail

### Color Palette (Dark Luxury)
```css
/* Base */
--bg-primary: #09090b;        /* Near black */
--bg-secondary: #18181b;      /* Elevated surfaces */
--bg-tertiary: #27272a;       /* Cards, inputs */

/* Accent - Magic Purple/Blue */
--accent-primary: #8b5cf6;    /* Violet 500 */
--accent-secondary: #6366f1;  /* Indigo 500 */
--accent-glow: rgba(139, 92, 246, 0.15);

/* Subtle Gradients */
--gradient-magic: linear-gradient(135deg, #8b5cf6 0%, #6366f1 50%, #3b82f6 100%);
--gradient-surface: linear-gradient(180deg, rgba(255,255,255,0.05) 0%, transparent 100%);

/* Text */
--text-primary: #fafafa;      /* Bright white */
--text-secondary: #a1a1aa;    /* Muted */
--text-tertiary: #71717a;     /* Subtle */

/* Borders */
--border-subtle: rgba(255, 255, 255, 0.06);
--border-hover: rgba(255, 255, 255, 0.1);

/* Status */
--success: #22c55e;
--warning: #f59e0b;
--error: #ef4444;
```

### Typography
```css
/* Font Stack - Premium Sans */
font-family: 'Inter', 'SF Pro Display', -apple-system, sans-serif;

/* Scale */
--text-xs: 0.75rem;    /* 12px - Labels */
--text-sm: 0.875rem;   /* 14px - Body small */
--text-base: 1rem;     /* 16px - Body */
--text-lg: 1.125rem;   /* 18px - Subheadings */
--text-xl: 1.25rem;    /* 20px - Headings */
--text-2xl: 1.5rem;    /* 24px - Section titles */
--text-3xl: 2rem;      /* 32px - Page titles */

/* Weights */
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;

/* Letter spacing - Tight for headers */
letter-spacing: -0.02em; /* Headers */
letter-spacing: -0.01em; /* Body */
```

### Glass Morphism & Effects
```css
/* Frosted Glass Panels */
.glass-panel {
  background: rgba(24, 24, 27, 0.8);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
}

/* Subtle Glow on Hover */
.magic-glow {
  box-shadow:
    0 0 0 1px rgba(139, 92, 246, 0.1),
    0 0 20px rgba(139, 92, 246, 0.1),
    0 0 40px rgba(139, 92, 246, 0.05);
}

/* Elevated Cards */
.card-elevated {
  background: linear-gradient(180deg,
    rgba(255,255,255,0.05) 0%,
    rgba(255,255,255,0.02) 100%
  );
  box-shadow:
    0 1px 2px rgba(0,0,0,0.3),
    0 4px 16px rgba(0,0,0,0.2);
}

/* Shimmer Effect for Loading */
.shimmer {
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255,255,255,0.05) 50%,
    transparent 100%
  );
  animation: shimmer 2s infinite;
}
```

### Animations (Smooth & Intentional)
```css
/* Base Transition */
--transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
--transition-base: 200ms cubic-bezier(0.4, 0, 0.2, 1);
--transition-slow: 300ms cubic-bezier(0.4, 0, 0.2, 1);

/* Spring Animation for Modals/Panels */
--spring: cubic-bezier(0.34, 1.56, 0.64, 1);

/* Hover Scale */
.hover-lift {
  transition: transform 200ms ease, box-shadow 200ms ease;
}
.hover-lift:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 30px rgba(0,0,0,0.3);
}

/* Fade In Up */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

### Component Styles

**Buttons**
```
┌─────────────────────────────────┐
│  Primary: Gradient bg + glow   │
│  ┌───────────────────────────┐ │
│  │   ✨ Generate Storyboard  │ │  ← Subtle shimmer on hover
│  └───────────────────────────┘ │
│                                 │
│  Secondary: Glass + border     │
│  ┌───────────────────────────┐ │
│  │      Edit Scene           │ │  ← Border glow on hover
│  └───────────────────────────┘ │
│                                 │
│  Ghost: Text only + underline  │
│  │      Cancel               │  ← Underline slides in
└─────────────────────────────────┘
```

**Input Fields**
```
┌─────────────────────────────────┐
│  Dark bg + subtle border       │
│  Focus: Purple glow ring       │
│  ┌───────────────────────────┐ │
│  │ Type your message...      │ │
│  └───────────────────────────┘ │
│  Placeholder: Muted text       │
└─────────────────────────────────┘
```

**Cards (Scene Cards)**
```
┌─────────────────────────────────┐
│  Glass background              │
│  Subtle gradient overlay       │
│  Hover: Lift + glow            │
│  Selected: Purple border glow  │
│                                 │
│  ┌─────────────────────────┐   │
│  │   Scene 1: Introduction │   │
│  │   ┌─────┐    ┌─────┐   │   │
│  │   │ IMG │ → │ IMG │   │   │
│  │   └─────┘    └─────┘   │   │
│  │   "The cell membrane..." │   │
│  │   ⏱ 8s  │  ✅ Ready    │   │
│  └─────────────────────────┘   │
└─────────────────────────────────┘
```

### Spacing Scale
```css
--space-1: 0.25rem;   /* 4px */
--space-2: 0.5rem;    /* 8px */
--space-3: 0.75rem;   /* 12px */
--space-4: 1rem;      /* 16px */
--space-5: 1.5rem;    /* 24px */
--space-6: 2rem;      /* 32px */
--space-8: 3rem;      /* 48px */
--space-10: 4rem;     /* 64px */
```

### Border Radius
```css
--radius-sm: 6px;     /* Buttons, inputs */
--radius-md: 10px;    /* Cards */
--radius-lg: 16px;    /* Panels, modals */
--radius-xl: 24px;    /* Large containers */
--radius-full: 9999px; /* Pills, avatars */
```

### Magic Touches
1. **Cursor trail** - Subtle glow follows cursor on canvas
2. **Particle effects** - Gentle sparkles on generation complete
3. **Sound design** - Soft UI sounds (optional, toggleable)
4. **Progress rings** - Animated circular progress with gradient stroke
5. **Skeleton loaders** - Elegant shimmer while loading
6. **Toast notifications** - Slide in with spring animation
7. **Keyboard shortcuts** - ⌘K command palette (Raycast-style)

---

## New Application Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           HEADER BAR                                     │
│  [Logo] EduVid Studio    [Project: 7th Grade Science]    [Settings] [?] │
├───────────────┬───────────────────────────────────────┬─────────────────┤
│               │                                       │                 │
│    DETAILS    │           MAIN WORKSPACE              │    AI CHAT      │
│    PANEL      │                                       │    SIDEBAR      │
│    (LEFT)     │  ┌─────────────────────────────────┐  │    (RIGHT)      │
│               │  │                                 │  │                 │
│  [Scene Info] │  │    CANVAS STORYBOARD VIEW       │  │  [Agent]        │
│  - Script     │  │                                 │  │                 │
│  - Characters │  │ [Scene 1] → [Scene 2] → [Scene 3│  │  Chat History   │
│  - Style      │  │                                 │  │                 │
│  - Images     │  └─────────────────────────────────┘  │  ─────────      │
│  - Video      │                                       │                 │
│               │  ┌─────────────────────────────────┐  │  [Input]        │
│  [Actions]    │  │    LINEAR TIMELINE EDITOR       │  │                 │
│  - Generate   │  │ 🎬──────────────────────────▶   │  │  💡 Suggestions │
│  - Edit       │  │ 🎤 Voice │ 🎵 Music             │  │                 │
│  - Delete     │  └─────────────────────────────────┘  │  📊 Cost Est.   │
│               │                                       │                 │
├───────────────┴───────────────────────────────────────┴─────────────────┤
│                         PROGRESS WIZARD BAR                              │
│  [1. Select] ──▶ [2. Storyboard] ──▶ [3. Generate] ──▶ [4. Final Edit]  │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Configuration & API Keys

### Firecrawl Integration
```typescript
// API Key (stored securely)
FIRECRAWL_API_KEY=fc-2ac24980910d462f8b52a44e2d21f031

// MCP Endpoint
https://mcp.firecrawl.dev/{API_KEY}/v2/mcp

// Available Tools:
// - firecrawl_search: Search web for topic research
// - firecrawl_scrape: Extract content from URLs
// - firecrawl_map: Discover URLs on a site
// - firecrawl_extract: Structured data extraction
```

### Database Strategy
```
Development: SQLite + ChromaDB (local, simple)
     ↓
Production: PostgreSQL + Supabase (scalable, hosted)
```

### Music Sources
- User upload (any audio file)
- Suno AI generation (optional integration)

---

## NEW: Cost Estimation System

### Cost Display Component
```
┌─────────────────────────────────────┐
│ 💰 PROJECTED COST ESTIMATE          │
├─────────────────────────────────────┤
│                                     │
│ Storyboard Generation               │
│   Gemini 2.0 Flash    $0.00 (free)  │
│                                     │
│ Image Generation (6 scenes × 2)     │
│   Imagen 4.0          ~$0.24        │
│   └─ 12 images × $0.02/img          │
│                                     │
│ Video Generation (6 scenes)         │
│   Veo 3.1 (8s each)   ~$3.00        │
│   └─ 6 clips × $0.50/clip           │
│                                     │
│ Voiceover (TTS)                     │
│   Google TTS          ~$0.12        │
│   └─ ~3000 chars × $0.04/1K         │
│                                     │
│ Web Research                        │
│   Firecrawl           ~$0.05        │
│   └─ ~5 searches × $0.01/search     │
│                                     │
├─────────────────────────────────────┤
│ ESTIMATED TOTAL       ~$3.41        │
│                                     │
│ ⚠️ Actual costs may vary based on   │
│    regenerations and extensions     │
└─────────────────────────────────────┘
```

### Cost Tracking Features
1. **Pre-generation estimate** - Show before user commits
2. **Real-time tracking** - Update as generation happens
3. **Session total** - Running cost for current session
4. **Per-provider breakdown** - Know which APIs cost most
5. **Budget alerts** - Warn when approaching limits

### Provider Pricing (Approximate)
| Provider | Type | Cost |
|----------|------|------|
| Claude Opus 4.5 | Text | $15/1M input, $75/1M output |
| Claude Sonnet 4.5 | Text | $3/1M input, $15/1M output |
| Gemini 2.0 Flash | Text | Free tier / $0.0001/1K tokens |
| Imagen 4.0 | Image | ~$0.02/image |
| GPT Image 1 | Image | ~$0.04/image |
| Veo 3.1 | Video (8s) | ~$0.50/clip |
| Sora 2 | Video | ~$0.20/second |
| Kling 2.1 | Video | ~$0.30/clip |
| Google TTS | Voice | $0.04/1K chars |
| ElevenLabs | Voice | ~$0.30/1K chars |
| Firecrawl | Search | ~$0.01/search |
| Suno | Music | ~$0.10/generation |

---

## Phase 1: Project Setup & Core Layout

### New Project Structure
```
eduvid-studio/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppShell.tsx           # Main layout container
│   │   │   ├── Header.tsx             # Top bar with project info
│   │   │   ├── ProgressWizard.tsx     # Step indicator bar
│   │   │   ├── LeftSidebar.tsx        # Details panel (collapsible)
│   │   │   └── RightSidebar.tsx       # AI Chat (collapsible)
│   │   │
│   │   ├── chat/
│   │   │   ├── AIChatSidebar.tsx      # Main chat container
│   │   │   ├── ChatMessage.tsx        # Individual message
│   │   │   ├── ChatInput.tsx          # Input with suggestions
│   │   │   ├── AgentStatus.tsx        # "Thinking...", "Researching..."
│   │   │   └── SuggestedActions.tsx   # Quick action buttons
│   │   │
│   │   ├── canvas/
│   │   │   ├── StoryboardCanvas.tsx   # Main canvas container
│   │   │   ├── SceneCard.tsx          # Draggable scene card
│   │   │   ├── SceneConnector.tsx     # Arrow/transition between scenes
│   │   │   ├── TransitionReview.tsx   # AI transition suggestions
│   │   │   └── CanvasControls.tsx     # Zoom, pan, add scene
│   │   │
│   │   ├── details/
│   │   │   ├── DetailsPanel.tsx       # Left sidebar container
│   │   │   ├── SceneEditor.tsx        # Script, descriptions, images
│   │   │   ├── CharacterConfig.tsx    # Character consistency settings
│   │   │   ├── StyleSelector.tsx      # Visual style picker
│   │   │   └── GenerationControls.tsx # Generate images/video buttons
│   │   │
│   │   ├── timeline/
│   │   │   ├── TimelineEditor.tsx     # Main timeline container
│   │   │   ├── VideoTrack.tsx         # Scene video clips
│   │   │   ├── AudioTrack.tsx         # Music/voiceover tracks
│   │   │   ├── Playhead.tsx           # Current position indicator
│   │   │   ├── TrackControls.tsx      # Mute, solo, volume
│   │   │   └── ExportPanel.tsx        # Final render settings
│   │   │
│   │   ├── cost/
│   │   │   ├── CostEstimator.tsx      # Main cost display
│   │   │   ├── CostBreakdown.tsx      # Per-provider breakdown
│   │   │   ├── BudgetAlert.tsx        # Warning when over budget
│   │   │   └── SessionCostTracker.tsx # Running total
│   │   │
│   │   ├── wizard/
│   │   │   ├── LessonSelector.tsx     # Simplified: Subject → Lesson
│   │   │   ├── SetupWizard.tsx        # Initial config (style, chars)
│   │   │   └── QuickStart.tsx         # "Describe your lesson" prompt
│   │   │
│   │   └── shared/
│   │       ├── DragDropContext.tsx    # dnd-kit provider
│   │       ├── VideoPlayer.tsx        # Unified video player
│   │       ├── ImageUpload.tsx        # Drag-drop image upload
│   │       └── LoadingStates.tsx      # Spinners, skeletons
│   │
│   ├── hooks/
│   │   ├── useStoryboard.ts           # Storyboard state management
│   │   ├── useAIChat.ts               # Chat state & API calls
│   │   ├── useTimeline.ts             # Timeline state management
│   │   ├── useFirecrawl.ts            # Firecrawl web search
│   │   ├── useDragDrop.ts             # Scene reordering
│   │   ├── useCostEstimator.ts        # Cost calculation
│   │   └── useExport.ts               # Final video export
│   │
│   ├── services/
│   │   ├── ai/
│   │   │   ├── chatAgent.ts           # Conversational AI logic
│   │   │   ├── storyboardAgent.ts     # Storyboard generation
│   │   │   ├── transitionAgent.ts     # Scene transition analysis
│   │   │   └── researchAgent.ts       # Firecrawl web search + synthesis
│   │   │
│   │   ├── generation/
│   │   │   ├── imageProviders.ts      # (reuse from v1)
│   │   │   ├── videoProviders.ts      # (reuse from v1)
│   │   │   ├── audioProviders.ts      # TTS, music generation
│   │   │   └── sunoProvider.ts        # Suno music generation
│   │   │
│   │   ├── cost/
│   │   │   ├── costCalculator.ts      # Calculate costs per operation
│   │   │   ├── providerPricing.ts     # Pricing data per provider
│   │   │   └── usageTracker.ts        # Track actual usage
│   │   │
│   │   ├── db/
│   │   │   ├── sqlite.ts              # SQLite for local dev
│   │   │   ├── supabase.ts            # Supabase for production
│   │   │   ├── chromadb.ts            # Vector storage for AI context
│   │   │   └── migrations/            # Database migrations
│   │   │
│   │   └── export/
│   │       ├── videoStitcher.ts       # Combine clips (FFmpeg.wasm)
│   │       ├── audioMixer.ts          # Mix audio tracks
│   │       └── finalRender.ts         # Export final video
│   │
│   ├── store/
│   │   ├── projectStore.ts            # Zustand store for project state
│   │   ├── chatStore.ts               # Chat history & context
│   │   ├── costStore.ts               # Cost tracking state
│   │   └── uiStore.ts                 # UI state (panels, zoom, etc.)
│   │
│   ├── types/
│   │   ├── scene.ts                   # Scene, Transition types
│   │   ├── timeline.ts                # Track, Clip types
│   │   ├── chat.ts                    # Message, Agent types
│   │   ├── cost.ts                    # Cost, Usage types
│   │   └── project.ts                 # Project, Lesson types
│   │
│   └── App.tsx
│
├── prisma/                            # Prisma ORM for SQLite/Postgres
│   └── schema.prisma
│
├── package.json
└── vite.config.ts
```

---

## Phase 2: Canvas Storyboard System

### Scene Card Component
```
┌────────────────────────────────────┐
│  ≡ Scene 1: Introduction           │  ← Drag handle
├────────────────────────────────────┤
│  ┌──────────┐    ┌──────────┐     │
│  │  START   │ ▶▶ │   END    │     │  ← Thumbnail images
│  │  IMAGE   │    │  IMAGE   │     │
│  └──────────┘    └──────────┘     │
├────────────────────────────────────┤
│  "The cell membrane controls..."   │  ← Script preview
├────────────────────────────────────┤
│  [🖼 Images] [🎬 Video] [✏️ Edit]  │  ← Quick actions
│  ⏱ 8s  │  💰 ~$0.54  │  ✅ Ready  │  ← Status + cost
└────────────────────────────────────┘
```

### Transition Connector
```
[Scene 1 END] ─────────────────▶ [Scene 2 START]
                    │
              ┌─────┴─────┐
              │ TRANSITION │
              │  ⚠️ Review │  ← AI flags if images don't match
              │  [Fix It]  │
              └───────────┘
```

### Drag & Drop Behavior
- Drag scenes to reorder
- AI automatically re-analyzes transitions when order changes
- Visual feedback during drag (ghost card, drop zones)
- Cost recalculates on scene changes

---

## Phase 3: AI Chat Sidebar (RIGHT)

### Chat Modes

**1. Global Mode** (no scene selected)
- "Create a lesson about photosynthesis"
- "Add a scene explaining the light reaction"
- "Change all characters to cartoon style"
- "Research the latest findings on climate change"
- "What will this lesson cost to generate?"

**2. Scene Mode** (scene selected)
- "Make this more engaging for 7th graders"
- "The character looks wrong, regenerate"
- "Extend this scene by 5 seconds"
- "Add a transition effect to the next scene"

### Agent Status Indicators
```
┌─────────────────────────────┐
│ 🤖 Agent Status             │
├─────────────────────────────┤
│ ● Researching photosynthesis│
│   via Firecrawl...          │
│                             │
│ ◐ Generating storyboard...  │
│   [████████░░] 80%          │
│                             │
│ 💰 Est. cost: ~$0.02        │
└─────────────────────────────┘
```

### Firecrawl Research Flow
```
User: "Research how mitosis works in plant cells"
     ↓
Agent: "🔍 Searching web for mitosis plant cells..."
     ↓
[Firecrawl search → scrape top results]
     ↓
Agent: "Found 5 sources. Key findings:
       1. Plant cells have a cell plate during cytokinesis
       2. The cell wall forms differently than animal cells
       3. [Source: biology.edu, khanacademy.org]

       Should I incorporate this into Scene 3?"
```

---

## Phase 4: Details Panel (LEFT)

### When Scene Selected
```
┌─────────────────────────────┐
│ SCENE 3: Mitosis Process    │
├─────────────────────────────┤
│ 📝 Script                   │
│ ┌─────────────────────────┐ │
│ │ During mitosis, the     │ │
│ │ cell divides into two   │ │
│ │ identical daughter...   │ │
│ └─────────────────────────┘ │
│ [Edit Script] [AI Rewrite]  │
├─────────────────────────────┤
│ 🎨 Start Image              │
│ ┌─────────────────────────┐ │
│ │      [IMAGE]            │ │
│ └─────────────────────────┘ │
│ Description: A single cell  │
│ [Upload] [Generate] [Edit]  │
├─────────────────────────────┤
│ 🎨 End Image                │
│ ┌─────────────────────────┐ │
│ │      [IMAGE]            │ │
│ └─────────────────────────┘ │
│ Description: Two cells...   │
│ [Upload] [Generate] [Edit]  │
├─────────────────────────────┤
│ 🎬 Video                    │
│ Duration: 8s                │
│ Status: ✅ Generated        │
│ [Preview] [Regenerate]      │
├─────────────────────────────┤
│ 💰 Scene Cost               │
│ Images: $0.04 (2 × $0.02)   │
│ Video:  $0.50               │
│ Total:  $0.54               │
├─────────────────────────────┤
│ 🔗 Transition to Scene 4    │
│ Status: ⚠️ Needs review     │
│ [Accept] [Fix] [Ignore]     │
└─────────────────────────────┘
```

---

## Phase 5: Timeline Editor

### Layout
```
┌─────────────────────────────────────────────────────────────────┐
│ TIMELINE                                    [Zoom: ─●────]      │
├─────────────────────────────────────────────────────────────────┤
│ Time  │ 0s      5s      10s     15s     20s     25s     30s    │
│ ──────┼─────────────────────────────────────────────────────── │
│ 🎬    │ [Scene 1  ] [Scene 2    ] [Scene 3] [Scene 4      ]    │
│ Video │ ████████░░ █████████████ ████████ ██████████████       │
│ ──────┼─────────────────────────────────────────────────────── │
│ 🎤    │ [    Narration Track - AI Generated Voice    ]         │
│ Voice │ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░          │
│ ──────┼─────────────────────────────────────────────────────── │
│ 🎵    │ [  Background Music (Upload / Suno Generated)  ]       │
│ Music │ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░       │
├─────────────────────────────────────────────────────────────────┤
│ 🔊 Master: [──●──] │ [▶ Play] [⏹ Stop] │ 💰 $3.41 │ [📤 Export]│
└─────────────────────────────────────────────────────────────────┘
```

---

## Phase 6: Database Schema

### SQLite/Postgres Schema (Prisma)
```prisma
model Project {
  id            String   @id @default(uuid())
  name          String
  grade         String
  subject       String
  topic         String
  style         String
  characterDesc String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  scenes        Scene[]
  chatHistory   ChatMessage[]
  costTracking  CostRecord[]
}

model Scene {
  id                String   @id @default(uuid())
  projectId         String
  project           Project  @relation(fields: [projectId], references: [id])
  order             Int
  title             String
  script            String
  customScript      String?
  startDescription  String
  endDescription    String
  startImageUrl     String?
  endImageUrl       String?
  videoUrl          String?
  audioUrl          String?
  duration          Int      @default(8)
  status            String   @default("pending")
  costEstimate      Float    @default(0)
  actualCost        Float    @default(0)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
}

model ChatMessage {
  id        String   @id @default(uuid())
  projectId String
  project   Project  @relation(fields: [projectId], references: [id])
  role      String   // "user" | "assistant" | "system"
  content   String
  sceneId   String?  // If message relates to specific scene
  createdAt DateTime @default(now())
}

model CostRecord {
  id         String   @id @default(uuid())
  projectId  String
  project    Project  @relation(fields: [projectId], references: [id])
  provider   String   // "gemini" | "imagen" | "veo" | "firecrawl" etc.
  operation  String   // "storyboard" | "image" | "video" | "search"
  inputUnits Int      // tokens, images, seconds, searches
  cost       Float
  sceneId    String?
  createdAt  DateTime @default(now())
}
```

---

## Phase 7: Tech Stack (Final)

### Frontend
- **React 19** + TypeScript
- **Vite** for build
- **Tailwind CSS** for styling
- **Zustand** for state management
- **dnd-kit** for drag-drop (better than react-dnd)
- **Framer Motion** for animations

### Backend/Database
- **SQLite** (dev) → **PostgreSQL/Supabase** (prod)
- **Prisma ORM** for database access
- **ChromaDB** for AI context/embeddings

### AI/APIs
- **Claude (Opus 4.5 / Sonnet 4.5)** - Primary chat agent, storyboard, transitions
- **Claude Code SDK** - Agentic workflows with MCP 2.0
- **Google Gemini** - Fallback chat, storyboard generation
- **Firecrawl** - Web search and scraping (API key configured)
- **Imagen 4 / GPT Image** - Image generation
- **Veo 3 / Sora 2** - Video generation
- **ElevenLabs / Google TTS** - Voiceover
- **Suno** - AI music generation (optional)

### Video Processing
- **FFmpeg.wasm** - Client-side video stitching
- **Web Audio API** - Audio mixing

---

## Implementation Priority

| Phase | Component | Priority | Est. Effort |
|-------|-----------|----------|-------------|
| 1 | Project Setup + Layout | P0 | 1 day |
| 1 | Progress Wizard | P0 | 0.5 day |
| 1 | Database (SQLite + Prisma) | P0 | 0.5 day |
| 2 | Canvas Storyboard | P0 | 2 days |
| 2 | Scene Card (draggable) | P0 | 1 day |
| 3 | AI Chat Sidebar | P0 | 2 days |
| 3 | Firecrawl Integration | P0 | 1 day |
| 4 | Details Panel (LEFT) | P1 | 1 day |
| 4 | Cost Estimator | P1 | 1 day |
| 5 | Transition Review | P1 | 1 day |
| 6 | Timeline Editor | P2 | 3 days |
| 6 | Audio Tracks (Voice + Music) | P2 | 1 day |
| 7 | Export Panel | P2 | 1 day |
| 7 | Suno Integration | P3 | 0.5 day |

**Total Estimated: ~16 days for full implementation**

---

## Next Steps

1. ✅ Plan finalized with all requirements
2. ⬜ Create new `eduvid-studio` project
3. ⬜ Set up Vite + React + Tailwind + Prisma
4. ⬜ Build AppShell layout (LEFT details, RIGHT chat)
5. ⬜ Implement Canvas Storyboard with dnd-kit
6. ⬜ Add AI Chat Sidebar with Firecrawl
7. ⬜ Build Cost Estimator system
8. ⬜ Create Timeline Editor
9. ⬜ Integrate all providers from v1
10. ⬜ Implement export functionality

---

## API Keys (Configured)

```env
# Anthropic (Claude Opus 4.5 / Sonnet 4.5 - Primary AI)
VITE_ANTHROPIC_API_KEY=<from settings>

# Firecrawl (Web Search/Scrape)
VITE_FIRECRAWL_API_KEY=fc-2ac24980910d462f8b52a44e2d21f031

# Google (Gemini, Imagen, Veo)
VITE_GOOGLE_API_KEY=<from settings>

# OpenAI (Sora, GPT Image)
VITE_OPENAI_API_KEY=<from settings>

# Suno (Music - optional)
VITE_SUNO_API_KEY=<optional>
```

Ready to start building when you give the go-ahead!
