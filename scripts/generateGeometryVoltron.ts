// TEST: 9th Grade Math Geometric Proofs - VOLTRON/MECHA ROBOT STYLE
// 3 scenes only, 8 seconds each
// Run with: npx tsx scripts/generateGeometryVoltron.ts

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

// VOLTRON / Giant Robot 80s Anime Style
const STYLE = "1980s Voltron/mecha anime style - colorful giant robots, bright energy beams, dramatic space backgrounds, cel animation, heroic robot poses, glowing power cores, combining transformation sequences, vibrant colors (red, blue, yellow, green), cosmic star fields";

// TEST: Only 3 scenes for quick validation
const TEST_CONFIG = {
    title: "MATH DEFENDERS: Unite for Vertical Angles!",
    filename: "geometry_voltron_vertical_angles_TEST",
    topic: "Proving Vertical Angles are Congruent",
    numScenes: 3,
    sceneDurationSeconds: 8,
    objectives: [
        "Define vertical angles as opposite angles formed by intersecting lines",
        "Prove vertical angles are congruent"
    ]
};

async function generateStoryboard(): Promise<Scene[]> {
    const minWords = Math.floor(TEST_CONFIG.sceneDurationSeconds * 2);
    const maxWords = Math.ceil(TEST_CONFIG.sceneDurationSeconds * 2.5);

    const prompt = `Create ${TEST_CONFIG.numScenes} scenes for a VOLTRON/GIANT ROBOT style educational video teaching "${TEST_CONFIG.topic}".

VISUAL STYLE: ${STYLE}

LEARNING OBJECTIVES:
${TEST_CONFIG.objectives.map((o, i) => `${i + 1}. ${o}`).join('\n')}

CREATE EXACTLY 3 SCENES:

SCENE 1 - HOOK:
- The Math Defender robots detect a geometric anomaly in space
- Their sensors show two energy beams crossing, creating mysterious angle patterns
- The lead robot announces they must investigate these "Vertical Angle formations"
- Dramatic reveal of glowing intersecting lines in space

SCENE 2 - TEACH:
- Close-up of the intersecting energy beams showing all 4 angles
- The robots scan the angles - OPPOSITE angles glow the SAME color (showing they match)
- Robot explains: When two lines cross, opposite angles are always equal
- Visual demonstration of the four angles lighting up in pairs

SCENE 3 - PROVE:
- Robot shows the proof visually: Adjacent angles combine to form a straight line (180°)
- If Angle A + Angle B = 180° AND Angle B + Angle C = 180°, then A = C!
- Victory pose - "Vertical Angles: ALWAYS CONGRUENT! Mission complete!"
- Robots power down with the proven theorem displayed as energy symbols

REQUIREMENTS:
1. NO TEXT visible - pure visual anime/robot animation
2. Each narration: ${minWords}-${maxWords} words
3. Heroic robot narrator voice - epic but educational

For each scene provide:
- "scene_type": "hook", "teach", or "prove"
- "visual_description": Voltron/mecha style visuals (NO TEXT, no weapons)
- "narration": Heroic narrator teaching the concept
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

    const prompt = `1980s Voltron/mecha anime style animation. ${STYLE}.

${transitionPrefix}${scene.visual_description}${transitionSuffix}

The heroic narrator says: "${scene.narration}"

Classic 80s anime robot cartoon, bright vibrant colors, dramatic poses, glowing energy effects, cosmic backgrounds. Mathematical concepts shown as glowing energy patterns. NO text or words visible on screen. Family-friendly heroic robots defending the universe with knowledge.`;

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

    const outputDir = path.join(process.cwd(), 'output', 'geometry_voltron');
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
    console.log('  🤖 MATH DEFENDERS: VOLTRON STYLE - TEST RUN 🤖');
    console.log('  Standard: MA.912.GR.1.1 - Geometric Proofs');
    console.log('  Style: 1980s Voltron/Mecha Anime');
    console.log(`  Test: ${TEST_CONFIG.numScenes} scenes x ${TEST_CONFIG.sceneDurationSeconds}s each`);
    console.log('  Provider: OpenAI Sora 2 (with audio)');
    console.log('='.repeat(70) + '\n');

    console.log('  "FORM VOLTRON! Defender of Mathematical Truth!"');
    console.log('                    - Math Defenders\n');

    console.log('Step 1: Generating VOLTRON storyboard...');
    const scenes = await generateStoryboard();

    console.log(`  Generated ${scenes.length} heroic scenes!\n`);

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
        console.log(`  Scene ${i + 1}/${scenes.length}: FORM VOLTRON!`);

        try {
            scene.videoUrl = await generateVideoWithSora(scene, i, scenes.length);
            console.log(`    🤖 MISSION ACCOMPLISHED!\n`);

            if (i < scenes.length - 1) {
                console.log(`    Waiting 5s before next scene...\n`);
                await sleep(5000);
            }
        } catch (error: any) {
            console.error(`    ❌ SYSTEM FAILURE: ${error.message}\n`);
        }
    }

    // Save manifest
    const outputDir = path.join(process.cwd(), 'output', 'geometry_voltron');
    const outputPath = path.join(outputDir, `${TEST_CONFIG.filename}.json`);

    const output = {
        title: TEST_CONFIG.title,
        standard: 'MA.912.GR.1.1',
        objectives: TEST_CONFIG.objectives,
        style: 'Voltron/Mecha 1980s Anime',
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
        console.log(`\nTo stitch: cd output/geometry_voltron && ffmpeg -f concat -safe 0 -i scenes.txt -c copy final.mp4`);
    }

    console.log('\n' + '='.repeat(70));
    console.log('  🤖 VOLTRON DEFENDERS: MISSION COMPLETE! 🤖');
    console.log('  Test videos saved to: output/geometry_voltron/');
    console.log('='.repeat(70) + '\n');
}

main().catch(console.error);
