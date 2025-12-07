// TEST: 9th Grade Math Geometric Proofs - GI JOE STYLE
// 3 scenes only, 11 seconds each for cleaner audio cuts
// Run with: npx tsx scripts/generateGeometryGIJoe.ts

import OpenAI from 'openai';
import { GoogleGenAI, Type } from "@google/genai";
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const GOOGLE_API_KEY = process.env.GEMINI_API_KEY || process.env.API_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

if (!GOOGLE_API_KEY || !OPENAI_API_KEY) {
    console.error('Missing API keys in .env.local');
    process.exit(1);
}

const ai = new GoogleGenAI({ apiKey: GOOGLE_API_KEY });
const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

interface Scene {
    visual_description: string;
    narration: string;
    transition_hint: string;
    scene_type: string;
    videoUrl?: string;
}

// GI JOE 80s Cartoon Style
const STYLE = "1980s GI JOE animated cartoon style - bold cel animation, heroic military characters, dramatic action poses, bright patriotic colors (red, blue, gold), laser beams, high-tech military equipment, dramatic sky backgrounds, Sunbow animation quality";

// TEST: Only 3 scenes for quick validation
const TEST_CONFIG = {
    title: "MATH FORCE: Operation Vertical Angles",
    filename: "geometry_gijoe_vertical_angles_TEST",
    topic: "Proving Vertical Angles are Congruent",
    numScenes: 3,
    sceneDurationSeconds: 8, // Sora supports 4, 8, or 12 - using 8 for shorter test
    objectives: [
        "Define vertical angles as opposite angles formed by intersecting lines",
        "Prove vertical angles are congruent"
    ]
};

async function generateStoryboard(): Promise<Scene[]> {
    const minWords = Math.floor(TEST_CONFIG.sceneDurationSeconds * 2);
    const maxWords = Math.ceil(TEST_CONFIG.sceneDurationSeconds * 2.5);

    const prompt = `Create ${TEST_CONFIG.numScenes} scenes for a GI JOE style educational video teaching "${TEST_CONFIG.topic}".

VISUAL STYLE: ${STYLE}

LEARNING OBJECTIVES:
${TEST_CONFIG.objectives.map((o, i) => `${i + 1}. ${o}`).join('\n')}

CREATE EXACTLY 3 SCENES:

SCENE 1 - HOOK:
- GI JOE style military briefing room
- Commander points to a holographic display showing two intersecting laser beams
- The four angles glow with mysterious energy
- Dramatic reveal: "The enemy has discovered the SECRET OF VERTICAL ANGLES!"

SCENE 2 - TEACH:
- Close-up on the intersecting lines showing all 4 angles
- Commander explains: When two lines cross, they create 4 angles
- Show visually that OPPOSITE angles (vertical angles) glow the same color
- Key teaching: Adjacent angles add to 180° (linear pair)

SCENE 3 - PROVE:
- Visual demonstration: If Angle A + Angle B = 180° AND Angle B + Angle C = 180°
- Then Angle A MUST equal Angle C!
- Victory pose - "Now you know... and knowing is half the battle!"

REQUIREMENTS:
1. NO TEXT visible - pure visual cartoon animation
2. Each narration: ${minWords}-${maxWords} words
3. GI JOE narrator voice style - dramatic but educational

For each scene provide:
- "scene_type": "hook", "teach", or "prove"
- "visual_description": GI JOE style cartoon visuals (NO TEXT)
- "narration": Dramatic narrator teaching the concept
- "transition_hint": How scene ends for smooth cut

Return as JSON array.`;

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
                        narration: { type: Type.STRING },
                        transition_hint: { type: Type.STRING },
                        scene_type: { type: Type.STRING }
                    },
                    required: ['visual_description', 'narration', 'transition_hint', 'scene_type']
                }
            }
        }
    });

    return JSON.parse(response.text || '[]');
}

async function generateVideoWithSora(
    scene: Scene,
    sceneIndex: number,
    totalScenes: number
): Promise<string> {
    let transitionPrefix = sceneIndex > 0 ? 'Scene continues smoothly from previous. ' : '';
    let transitionSuffix = sceneIndex < totalScenes - 1 ? ` Scene ends with: ${scene.transition_hint}` : '';

    const prompt = `GI JOE 1980s animated cartoon style. ${STYLE}.

${transitionPrefix}${scene.visual_description}${transitionSuffix}

The dramatic narrator says: "${scene.narration}"

Classic 1980s Sunbow animation quality, bright colors, heroic compositions, military sci-fi setting. Mathematical concepts shown as glowing holographic displays. NO text or words visible on screen.`;

    console.log(`\n    Submitting to Sora API...`);
    console.log(`    Scene type: ${scene.scene_type.toUpperCase()}`);

    let video = await openai.videos.create({
        model: 'sora-2',
        prompt: prompt,
        size: '1280x720',
        seconds: String(TEST_CONFIG.sceneDurationSeconds)
    });

    console.log(`    Video ID: ${video.id}`);

    let dots = 0;
    while (video.status === 'in_progress' || video.status === 'queued') {
        await sleep(3000);
        try {
            video = await openai.videos.retrieve(video.id);
            const progress = video.progress ?? 0;
            process.stdout.write(`\r    Progress: ${progress.toFixed(0)}% ${''.padEnd(dots % 4, '.')}`);
            dots++;
        } catch (error: any) {
            if (error.status === 503) {
                await sleep(5000);
                continue;
            }
            throw error;
        }
    }

    console.log('');

    if (video.status === 'failed') {
        throw new Error((video as any).error?.message || 'Video generation failed');
    }

    console.log(`    Downloading video...`);
    const content = await openai.videos.downloadContent(video.id);
    const arrayBuffer = await content.arrayBuffer();

    const outputDir = path.join(process.cwd(), 'output', 'geometry_gijoe');
    fs.mkdirSync(outputDir, { recursive: true });

    const filename = `scene_${String(sceneIndex + 1).padStart(2, '0')}_${scene.scene_type}_${Date.now()}.mp4`;
    const filepath = path.join(outputDir, filename);
    fs.writeFileSync(filepath, Buffer.from(arrayBuffer));

    console.log(`    Saved: ${filepath}`);
    return filepath;
}

function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
    console.log('\n' + '='.repeat(70));
    console.log('  🎖️  MATH FORCE: GI JOE STYLE - TEST RUN 🎖️');
    console.log('  Standard: MA.912.GR.1.1 - Geometric Proofs');
    console.log('  Style: 1980s GI JOE Animated Cartoon');
    console.log(`  Test: ${TEST_CONFIG.numScenes} scenes x ${TEST_CONFIG.sceneDurationSeconds}s each`);
    console.log('  Provider: OpenAI Sora 2 (with audio)');
    console.log('='.repeat(70) + '\n');

    console.log('  "Now you know... and knowing is HALF the battle!"');
    console.log('                    - Math Force Commander\n');

    console.log('Step 1: Generating GI JOE storyboard...');
    const scenes = await generateStoryboard();

    console.log(`  Generated ${scenes.length} tactical scenes!\n`);

    scenes.forEach((scene, idx) => {
        const wordCount = scene.narration.split(' ').length;
        console.log(`  Scene ${idx + 1} [${scene.scene_type.toUpperCase()}]:`);
        console.log(`    Visual: ${scene.visual_description.substring(0, 60)}...`);
        console.log(`    Narration (${wordCount} words): "${scene.narration.substring(0, 50)}..."`);
        console.log(`    Transition: ${scene.transition_hint}\n`);
    });

    console.log('\nStep 2: Generating videos with Sora...\n');

    for (let i = 0; i < scenes.length; i++) {
        const scene = scenes[i];
        console.log(`  Scene ${i + 1}/${scenes.length}: GO JOE!`);

        try {
            scene.videoUrl = await generateVideoWithSora(scene, i, scenes.length);
            console.log(`    🎖️  MISSION ACCOMPLISHED!\n`);

            if (i < scenes.length - 1) {
                console.log(`    Waiting 5s before next scene...\n`);
                await sleep(5000);
            }
        } catch (error: any) {
            console.error(`    ❌ COBRA WINS: ${error.message}\n`);
        }
    }

    // Save manifest
    const outputDir = path.join(process.cwd(), 'output', 'geometry_gijoe');
    const outputPath = path.join(outputDir, `${TEST_CONFIG.filename}.json`);

    const output = {
        title: TEST_CONFIG.title,
        standard: 'MA.912.GR.1.1',
        objectives: TEST_CONFIG.objectives,
        style: 'GI JOE 1980s Cartoon',
        duration: `${TEST_CONFIG.numScenes * TEST_CONFIG.sceneDurationSeconds} seconds`,
        provider: 'OpenAI Sora 2',
        hasAudio: true,
        testRun: true,
        generatedAt: new Date().toISOString(),
        scenes: scenes.map((s, idx) => ({
            sceneNumber: idx + 1,
            sceneType: s.scene_type,
            visualDescription: s.visual_description,
            narration: s.narration,
            transitionHint: s.transition_hint,
            wordCount: s.narration.split(' ').length,
            videoPath: s.videoUrl
        }))
    };

    fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));
    console.log(`\nSaved manifest: ${outputPath}`);

    // Generate FFmpeg concat file
    const scenesWithVideos = scenes.filter(s => s.videoUrl);
    if (scenesWithVideos.length > 0) {
        const concatFile = scenesWithVideos
            .map(s => `file '${path.basename(s.videoUrl!)}'`)
            .join('\n');
        fs.writeFileSync(path.join(outputDir, 'scenes.txt'), concatFile);
        console.log(`Generated scenes.txt for FFmpeg concatenation`);
        console.log(`\nTo stitch: cd output/geometry_gijoe && ffmpeg -f concat -safe 0 -i scenes.txt -c copy final.mp4`);
    }

    console.log('\n' + '='.repeat(70));
    console.log('  🎖️  NOW YOU KNOW... AND KNOWING IS HALF THE BATTLE! 🎖️');
    console.log('  Test videos saved to: output/geometry_gijoe/');
    console.log('='.repeat(70) + '\n');
}

main().catch(console.error);
