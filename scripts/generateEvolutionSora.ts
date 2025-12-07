// Node.js Script to generate 7th Grade Science Lesson: Evolution & Natural Selection
// Standard: 7_sci_3.2.6
// Run with: npx tsx scripts/generateEvolutionSora.ts

import OpenAI from 'openai';
import { GoogleGenAI, Type } from "@google/genai";
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

const GOOGLE_API_KEY = process.env.GEMINI_API_KEY || process.env.API_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

if (!GOOGLE_API_KEY) {
    console.error('Missing GEMINI_API_KEY in .env.local');
    process.exit(1);
}

if (!OPENAI_API_KEY) {
    console.error('Missing OPENAI_API_KEY in .env.local');
    process.exit(1);
}

// Initialize clients
const ai = new GoogleGenAI({ apiKey: GOOGLE_API_KEY });
const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

interface Scene {
    visual_description: string;
    narration: string;
    videoUrl?: string;
}

interface VideoConfig {
    title: string;
    filename: string;
    topic: string;
    objective: string;
    context: string;
    durationMinutes: number;
    sceneDurationSeconds: number;
}

// 2 videos covering 7_sci_3.2.6 - Evolution & Natural Selection
const VIDEOS: VideoConfig[] = [
    {
        title: "Video 1: Darwin's Theory of Evolution by Natural Selection",
        filename: "video1_darwin_evolution",
        topic: "Darwin's Theory of Evolution by Natural Selection",
        objective: "Examine Darwin's theory of evolution by natural selection",
        context: `Focus on VISUAL storytelling (no text/words should appear in the video):
        1. Show Charles Darwin as a young naturalist on the HMS Beagle sailing to the Galapagos Islands
        2. Visualize the famous Galapagos finches with different beak shapes - show them eating different foods
        3. Demonstrate variation within a population - show a group of animals with slight differences
        4. Show survival of the fittest - animals competing for food, some succeeding, some not
        5. Illustrate inheritance - parent animals with offspring that share their traits
        6. Time-lapse visual of species changing over many generations
        7. Show fossils in rock layers revealing change over time
        Use nature documentary style with rich wildlife visuals.`,
        durationMinutes: 4,
        sceneDurationSeconds: 12
    },
    {
        title: "Video 2: Modern Evolutionary Theory & Genetic Variation",
        filename: "video2_modern_evolution",
        topic: "Modern Synthesis of Evolution and Genetic Variation",
        objective: "Understand modern evolutionary theory and connect genetic variation to evolutionary outcomes",
        context: `Focus on VISUAL storytelling (no text/words should appear in the video):
        1. Zoom into a cell showing DNA double helix - the source of genetic information
        2. Show DNA replication with occasional mutations (visual errors during copying)
        3. Demonstrate how mutations create variation - show animals with different colored fur/feathers
        4. Environmental changes - show climate shifting, habitats changing
        5. Natural selection in action - camouflaged animals surviving, visible ones being caught
        6. Peppered moths example - light and dark moths on tree bark before/after industrial pollution
        7. Modern examples - bacteria becoming resistant, showing petri dishes
        8. Tree of life visual - all species connected through common ancestry
        Use a blend of microscopic cell views and nature documentary footage.`,
        durationMinutes: 4,
        sceneDurationSeconds: 12
    }
];

const STYLE = "Nature documentary with cinematic wildlife footage, BBC Earth quality, professional narration style";
const CHARACTER = "Wildlife and microscopic imagery - animals in natural habitats, DNA molecules, cells dividing, fossils, geological layers";

async function generateStoryboard(
    topic: string,
    context: string,
    objective: string,
    durationMinutes: number,
    sceneDurationSeconds: number
): Promise<Scene[]> {
    const numScenes = Math.ceil((durationMinutes * 60) / sceneDurationSeconds);
    const minWords = Math.floor(sceneDurationSeconds * 2);
    const maxWords = Math.ceil(sceneDurationSeconds * 2.5);

    const prompt = `Create a storyboard for an educational science video about "${topic}" for 7th graders.

CRITICAL RULES:
1. Generate exactly ${numScenes} scenes (${durationMinutes} min / ${sceneDurationSeconds}s per scene)
2. NO TEXT/WORDS should appear in the visual descriptions - AI video cannot render readable text
3. Each narration must be ${minWords}-${maxWords} words (will be spoken during ${sceneDurationSeconds}s clip)
4. Learning objective: "${objective}"

Additional context: ${context}

Style: ${STYLE}
Visuals: ${CHARACTER}

For each scene provide:
1. "visual_description": A detailed description of what appears VISUALLY in the scene. Focus on:
   - Natural environments, wildlife, organisms
   - Microscopic views of cells, DNA, molecules
   - Camera movement (zoom, pan, tracking shot, time-lapse)
   - DO NOT include any text, words, titles, labels, diagrams with text, or written content

2. "narration": The voice-over script for this scene (${minWords}-${maxWords} words). Make it engaging for 7th graders, like a nature documentary narrator.

Return as a JSON array of objects with "visual_description" and "narration" keys.`;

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

    return JSON.parse(response.text || '[]');
}

async function generateVideoWithSora(
    visualDescription: string,
    narration: string,
    duration: number
): Promise<string> {
    const prompt = `${STYLE} style video. ${visualDescription}

The narrator speaks in a calm, educational tone: "${narration}"

High quality nature documentary footage, smooth camera movement, professional BBC Earth style. No text or words visible on screen.`;

    console.log(`    Submitting to Sora API...`);

    let video = await openai.videos.create({
        model: 'sora-2',
        prompt: prompt,
        size: '1280x720',
        seconds: String(duration)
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
                console.log('\n    API busy, retrying...');
                await sleep(5000);
                continue;
            }
            throw error;
        }
    }

    console.log('');

    if (video.status === 'failed') {
        const errorMsg = (video as any).error?.message || 'Video generation failed';
        throw new Error(errorMsg);
    }

    console.log(`    Downloading video...`);
    const content = await openai.videos.downloadContent(video.id);
    const arrayBuffer = await content.arrayBuffer();

    const outputDir = path.join(process.cwd(), 'output', 'evolution_sora');
    fs.mkdirSync(outputDir, { recursive: true });

    const filename = `scene_${Date.now()}.mp4`;
    const filepath = path.join(outputDir, filename);
    fs.writeFileSync(filepath, Buffer.from(arrayBuffer));

    console.log(`    Saved: ${filepath}`);
    return filepath;
}

function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function processVideo(config: VideoConfig): Promise<{ scenes: Scene[], outputPath: string }> {
    console.log(`\n${'='.repeat(70)}`);
    console.log(`  ${config.title}`);
    console.log(`${'='.repeat(70)}\n`);

    console.log('Step 1: Generating storyboard with Gemini...');
    const scenes = await generateStoryboard(
        config.topic,
        config.context,
        config.objective,
        config.durationMinutes,
        config.sceneDurationSeconds
    );
    console.log(`  Generated ${scenes.length} scenes\n`);

    scenes.forEach((scene, idx) => {
        const wordCount = scene.narration.split(' ').length;
        console.log(`  Scene ${idx + 1}: ${scene.visual_description.substring(0, 60)}...`);
        console.log(`    Narration (${wordCount} words): "${scene.narration.substring(0, 50)}..."\n`);
    });

    console.log('\nStep 2: Generating videos with Sora...\n');

    for (let i = 0; i < scenes.length; i++) {
        const scene = scenes[i];
        console.log(`  Scene ${i + 1}/${scenes.length}:`);

        try {
            scene.videoUrl = await generateVideoWithSora(
                scene.visual_description,
                scene.narration,
                config.sceneDurationSeconds
            );
            console.log(`    SUCCESS\n`);

            if (i < scenes.length - 1) {
                console.log(`    Waiting 5s before next scene...\n`);
                await sleep(5000);
            }
        } catch (error: any) {
            console.error(`    FAILED: ${error.message}\n`);
        }
    }

    const outputDir = path.join(process.cwd(), 'output', 'evolution_sora');
    fs.mkdirSync(outputDir, { recursive: true });

    const outputPath = path.join(outputDir, `${config.filename}.json`);
    const output = {
        title: config.title,
        standard: '7_sci_3.2.6',
        objective: config.objective,
        duration: `${config.durationMinutes} minutes`,
        provider: 'OpenAI Sora 2',
        hasAudio: true,
        generatedAt: new Date().toISOString(),
        scenes: scenes.map((s, idx) => ({
            sceneNumber: idx + 1,
            visualDescription: s.visual_description,
            narration: s.narration,
            wordCount: s.narration.split(' ').length,
            videoPath: s.videoUrl
        }))
    };

    fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));
    console.log(`\nSaved manifest: ${outputPath}`);

    return { scenes, outputPath };
}

async function main() {
    console.log('\n' + '='.repeat(70));
    console.log('  7TH GRADE SCIENCE LESSON GENERATOR');
    console.log('  Standard: 7_sci_3.2.6 - Evolution & Natural Selection');
    console.log('  Provider: OpenAI Sora 2 (with audio)');
    console.log('  Scene Duration: 12 seconds');
    console.log(`  Videos: ${VIDEOS.length} x 4-minute videos`);
    console.log('='.repeat(70) + '\n');

    const results: { title: string; path: string; videoCount: number }[] = [];

    for (let i = 0; i < VIDEOS.length; i++) {
        const video = VIDEOS[i];
        console.log(`\nProcessing Video ${i + 1} of ${VIDEOS.length}...`);

        try {
            const { scenes, outputPath } = await processVideo(video);
            results.push({
                title: video.title,
                path: outputPath,
                videoCount: scenes.filter(s => s.videoUrl).length
            });

            if (i < VIDEOS.length - 1) {
                console.log('\nWaiting 10 seconds before next video...\n');
                await sleep(10000);
            }
        } catch (error: any) {
            console.error(`\nFailed to process ${video.title}: ${error.message}`);
        }
    }

    console.log('\n' + '='.repeat(70));
    console.log('  GENERATION COMPLETE');
    console.log('='.repeat(70));

    results.forEach((result, idx) => {
        console.log(`\n${idx + 1}. ${result.title}`);
        console.log(`   Output: ${result.path}`);
        console.log(`   Videos generated: ${result.videoCount}`);
    });

    console.log('\n\nAll videos saved to output/evolution_sora/');
    console.log('Each video includes synchronized audio narration.\n');
}

main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
});
