# EduVid Creator - Complete Workflow Guide

## Overview

This system generates educational videos by combining:
1. **Gemini AI** - Creates storyboards and generates images
2. **OpenAI Sora** - Generates videos WITH audio (narration)
3. **Fal.ai** - Alternative video providers (Kling, Hailuo, etc.) - NO audio

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER INPUT                                │
│  (Grade, Subject, Standard, Style, Duration)                    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   STEP 1: STORYBOARD GENERATION                  │
│                        (Gemini 2.5 Flash)                        │
│                                                                  │
│  Input:  Topic, Objectives, Duration, Scene Length, Style       │
│  Output: Array of scenes with:                                   │
│          - visual_description (what to show)                    │
│          - narration/script (what to say)                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   STEP 2: VIDEO GENERATION                       │
│                                                                  │
│  Option A: OpenAI Sora (RECOMMENDED - has audio!)               │
│  ─────────────────────────────────────────────────              │
│  - Durations: 4, 8, or 12 seconds ONLY                          │
│  - Sizes: 1280x720 or 1920x1080                                 │
│  - Generates video + narration audio from prompt                │
│  - Cost: ~$0.05/second                                          │
│                                                                  │
│  Option B: Fal.ai Providers (no audio)                          │
│  ─────────────────────────────────────────────────              │
│  - Kling: Up to 10s, best quality                               │
│  - Hailuo: Up to 10s, good character consistency                │
│  - Requires separate audio generation                           │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   STEP 3: OUTPUT                                 │
│                                                                  │
│  - Individual scene MP4 files                                   │
│  - JSON manifest with metadata                                  │
│  - Ready for video editing/concatenation                        │
└─────────────────────────────────────────────────────────────────┘
```

---

## API Configuration

### .env.local
```bash
# Google Gemini - for storyboards and image generation
GEMINI_API_KEY=your_gemini_api_key

# OpenAI - for Sora video generation (WITH AUDIO)
OPENAI_API_KEY=your_openai_api_key

# Fal.ai - for alternative video providers (NO AUDIO)
FAL_API_KEY=your_fal_api_key

# Default video provider
VIDEO_PROVIDER=sora  # Options: sora, kling, hailuo, veo, etc.
```

---

## Key Code Components

### 1. Storyboard Generation (Gemini)

```typescript
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function generateStoryboard(topic, objectives, duration, sceneLength) {
    const numScenes = Math.ceil((duration * 60) / sceneLength);
    const wordsPerScene = sceneLength * 2.5; // ~2.5 words per second

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [{ parts: [{ text: prompt }] }],
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        visual_description: { type: Type.STRING },
                        narration: { type: Type.STRING }
                    },
                    required: ['visual_description', 'narration']
                }
            }
        }
    });

    return JSON.parse(response.text);
}
```

### 2. Video Generation (Sora - WITH AUDIO)

```typescript
import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function generateVideoWithSora(visualDescription, narration, duration) {
    // IMPORTANT: duration must be 4, 8, or 12 seconds ONLY
    const validDuration = [4, 8, 12].includes(duration) ? duration : 12;

    // Create video - Sora generates audio from the narration in the prompt
    let video = await openai.videos.create({
        model: 'sora-2',           // or 'sora-2-pro' for higher quality
        prompt: `${visualDescription}. Narrator says: "${narration}"`,
        size: '1280x720',          // or '1920x1080'
        seconds: String(validDuration)
    });

    // Poll for completion
    while (video.status === 'in_progress' || video.status === 'queued') {
        await sleep(3000);
        video = await openai.videos.retrieve(video.id);
    }

    // Download the video
    const content = await openai.videos.downloadContent(video.id);
    const arrayBuffer = await content.arrayBuffer();

    // Save to file
    fs.writeFileSync(outputPath, Buffer.from(arrayBuffer));

    return outputPath;
}
```

### 3. Video Generation (Fal.ai - NO AUDIO)

```typescript
import { fal } from "@fal-ai/client";

fal.config({ credentials: process.env.FAL_API_KEY });

async function generateVideoWithKling(imageB64, prompt, duration) {
    // First upload the start image
    const imageUrl = await fal.storage.upload(imageFile);

    // Generate video (NO AUDIO)
    const result = await fal.subscribe("fal-ai/kling-video/v2/master/image-to-video", {
        input: {
            prompt: prompt,
            image_url: imageUrl,
            duration: String(Math.min(duration, 10)),
            aspect_ratio: '16:9'
        }
    });

    return result.data.video.url;
}
```

---

## Video Provider Comparison

| Provider | Max Duration | Audio | Quality | Cost | Best For |
|----------|-------------|-------|---------|------|----------|
| **Sora** | 12s | YES | Excellent | $0.05/s | Educational with narration |
| **Sora Pro** | 12s | YES | Premium | $0.15/s | High-quality productions |
| Kling | 10s | NO | Excellent | $0.10/s | Visual-only content |
| Hailuo | 10s | NO | Great | $0.08/s | Character consistency |
| Veo | 8s | YES | Good | $0.0125/s | Budget option (10/day limit) |

---

## Creating a New Video Generation Script

### Template Structure

```typescript
// scripts/generateMyLesson.ts

import OpenAI from 'openai';
import { GoogleGenAI, Type } from "@google/genai";
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

// 1. DEFINE YOUR VIDEO CONFIGURATION
const VIDEOS = [
    {
        title: "Your Video Title",
        filename: "output_filename",
        topic: "Main Topic",
        objective: "Learning Objective",
        context: `Detailed instructions for scene generation:
            - Visual style (documentary, comic book, anime, etc.)
            - Key concepts to cover
            - IMPORTANT: Specify "no text visible" for AI video
        `,
        durationMinutes: 4,      // Total video length
        sceneDurationSeconds: 12  // Must be 4, 8, or 12 for Sora
    }
];

// 2. DEFINE YOUR VISUAL STYLE
const STYLE = "Your visual style description";

// 3. GENERATE STORYBOARD FUNCTION
async function generateStoryboard(...) { /* Gemini call */ }

// 4. GENERATE VIDEO FUNCTION
async function generateVideoWithSora(...) { /* Sora call */ }

// 5. PROCESS EACH VIDEO
async function processVideo(config) {
    // Generate storyboard
    const scenes = await generateStoryboard(...);

    // Generate each scene as video
    for (const scene of scenes) {
        scene.videoUrl = await generateVideoWithSora(...);
    }

    // Save manifest
    fs.writeFileSync(outputPath, JSON.stringify(output));
}

// 6. MAIN ENTRY
async function main() {
    for (const video of VIDEOS) {
        await processVideo(video);
    }
}

main();
```

---

## Style Examples

### Documentary Style
```typescript
const STYLE = "Nature documentary with cinematic wildlife footage, BBC Earth quality, professional narration";
```

### Marvel Comic Book Style
```typescript
const STYLE = "Marvel comic book style with bold colors, dramatic lighting, action poses, dynamic camera angles, Jack Kirby inspired visuals";
```

### Anime Style
```typescript
const STYLE = "Japanese anime style with vibrant colors, expressive characters, dynamic action sequences, Studio Ghibli quality backgrounds";
```

### Pixar/3D Animation Style
```typescript
const STYLE = "Pixar-quality 3D animation with expressive characters, rich lighting, detailed environments, emotional storytelling";
```

### Minimalist Infographic
```typescript
const STYLE = "Clean minimalist infographic style, flat design, smooth animations, professional data visualization";
```

---

## Critical Rules for AI Video

### DO:
- Use purely visual descriptions
- Include camera movements (pan, zoom, track)
- Describe actions and emotions
- Specify lighting and atmosphere
- Include narration in the prompt for audio

### DON'T:
- Include text, titles, labels, or written words
- Assume AI can render readable text
- Use diagrams with labels
- Include speech bubbles

### Example Good Prompt:
```
"A scientist in a white lab coat examines a glowing DNA helix rotating in mid-air.
The camera slowly zooms in as blue light illuminates her face.
Narrator says: 'Inside every living cell lies the blueprint of life - DNA.'"
```

### Example Bad Prompt:
```
"A diagram showing DNA with labels pointing to the double helix structure
and text explaining adenine, thymine, guanine, and cytosine bases."
```

---

## Calculating Scene Count

```typescript
// Formula
const totalSeconds = durationMinutes * 60;
const numScenes = Math.ceil(totalSeconds / sceneDurationSeconds);

// Example: 4-minute video with 12-second scenes
// 4 * 60 = 240 seconds
// 240 / 12 = 20 scenes

// Words per scene (for narration)
const wordsPerSecond = 2.5;  // Average speaking rate
const wordsPerScene = sceneDurationSeconds * wordsPerSecond;
// 12 * 2.5 = 30 words per scene
```

---

## Output Structure

```
output/
├── civics_sora/
│   ├── scene_1234567890.mp4
│   ├── scene_1234567891.mp4
│   ├── scene_1234567892.mp4
│   └── video1_ancient_greece.json  (manifest)
│
├── evolution_sora/
│   ├── scene_1234567893.mp4
│   └── video1_darwin_evolution.json
│
└── evolution_comic/
    ├── scene_1234567894.mp4
    └── evolution_comic_hero.json
```

### Manifest JSON Structure
```json
{
    "title": "Video Title",
    "standard": "SS.7.CG.1.1",
    "objective": "Learning objective",
    "duration": "4 minutes",
    "provider": "OpenAI Sora 2",
    "hasAudio": true,
    "generatedAt": "2024-12-04T22:00:00.000Z",
    "scenes": [
        {
            "sceneNumber": 1,
            "visualDescription": "...",
            "narration": "...",
            "wordCount": 28,
            "videoPath": "/path/to/scene.mp4"
        }
    ]
}
```

---

## Running Generation Scripts

```bash
# Run a generation script
npx tsx scripts/generateCivicsSora.ts

# Run in background (for long generations)
npx tsx scripts/generateEvolutionSora.ts 2>&1 &

# Check output
ls -la output/civics_sora/
```

---

## Cost Estimation

```
For a 4-minute video (20 scenes x 12 seconds):

Sora:     20 scenes x 12s x $0.05/s = $12.00
Sora Pro: 20 scenes x 12s x $0.15/s = $36.00
Kling:    24 scenes x 10s x $0.10/s = $24.00

Full lesson (3 x 4-min videos):
Sora:     $36.00
Sora Pro: $108.00
```

---

## Next Steps to Enhance

1. **Add TTS for non-Sora providers** - Generate audio separately with ElevenLabs or OpenAI TTS
2. **Auto-concatenate scenes** - Use FFmpeg to stitch scenes together
3. **Add background music** - Mix narration with educational background tracks
4. **Create thumbnail generator** - Auto-generate video thumbnails
5. **Build progress dashboard** - Real-time generation monitoring
6. **Add batch processing** - Queue multiple lessons for overnight generation

---

## Quick Start New Project

```bash
# 1. Copy the template
cp scripts/generateEvolutionSora.ts scripts/generateMyLesson.ts

# 2. Edit the VIDEOS configuration
# 3. Update STYLE for your visual approach
# 4. Run it
npx tsx scripts/generateMyLesson.ts
```

That's it! The system handles storyboarding, video generation, and output organization automatically.
