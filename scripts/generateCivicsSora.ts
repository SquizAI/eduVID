// Node.js Script to generate 7th Grade Civics Lesson using OpenAI Sora (with audio)
// Run with: npx tsx scripts/generateCivicsSora.ts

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

// 3 videos covering SS.7.CG.1.1 - Ancient Influences on American Government
const VIDEOS: VideoConfig[] = [
    {
        title: "Video 1: Ancient Greece's Influence on American Government",
        filename: "video1_ancient_greece_sora",
        topic: "Ancient Greece and American Democracy",
        objective: "Explain the influence of ancient Greece on America's constitutional republic",
        context: `Focus on VISUAL storytelling (no text/words should appear in the video):
        1. Show the Athenian Agora with citizens gathering, raising hands to vote
        2. Greek philosophers (Socrates, Plato, Aristotle) teaching students in outdoor settings
        3. Visual transitions from ancient Greek architecture to modern U.S. Capitol building
        4. Citizens participating in democracy - both ancient (togas) and modern (suits)
        5. The concept of civic duty shown through people serving their community
        Make scenes visually rich and educational for 7th graders.`,
        durationMinutes: 4,
        sceneDurationSeconds: 12
    },
    {
        title: "Video 2: Ancient Rome's Influence on American Government",
        filename: "video2_ancient_rome_sora",
        topic: "Ancient Rome and the American Republic",
        objective: "Explain the influence of ancient Rome on America's constitutional republic",
        context: `Focus on VISUAL storytelling (no text/words should appear in the video):
        1. Roman Senate chamber with senators debating in togas
        2. Roman judges presiding over fair trials
        3. Architecture comparison - Roman columns and arches transforming into U.S. government buildings
        4. Split scenes showing Roman balance of power vs American three branches
        5. Symbolic imagery: eagles, fasces (bundle of rods), classical architecture
        Make scenes visually rich and educational for 7th graders.`,
        durationMinutes: 4,
        sceneDurationSeconds: 12
    },
    {
        title: "Video 3: Judeo-Christian Ethics & Ancient Influences Combined",
        filename: "video3_synthesis_sora",
        topic: "Foundations of American Values - Combining Ancient Wisdom",
        objective: "Compare democratic principles and explain how Judeo-Christian ethical ideas influenced America",
        context: `Focus on VISUAL storytelling (no text/words should appear in the video):
        1. Ancient scrolls and tablets being written - the concept of written law
        2. Visual comparison: Greek assembly, Roman Senate, American Congress side by side
        3. Symbolic imagery of justice, equality, and human dignity
        4. The Founding Fathers studying ancient documents and designing the Constitution
        5. Diverse modern Americans participating in democracy - voting, civic engagement
        6. Unity imagery - many people coming together as one nation
        Make scenes visually rich and educational for 7th graders.`,
        durationMinutes: 4,
        sceneDurationSeconds: 12
    }
];

const STYLE = "Cinematic educational documentary with realistic lighting and professional cinematography";
const CHARACTER = "A diverse mix of historical and modern people - ancient Greeks in togas, Roman senators, American Founding Fathers in colonial attire, and modern diverse Americans";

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

    const prompt = `Create a storyboard for an educational video about "${topic}" for 7th graders.

CRITICAL RULES:
1. Generate exactly ${numScenes} scenes (${durationMinutes} min / ${sceneDurationSeconds}s per scene)
2. NO TEXT/WORDS should appear in the visual descriptions - AI video cannot render readable text
3. Each narration must be ${minWords}-${maxWords} words (will be spoken during ${sceneDurationSeconds}s clip)
4. Learning objective: "${objective}"

Additional context: ${context}

Style: ${STYLE}
Characters: ${CHARACTER}

For each scene provide:
1. "visual_description": A detailed description of what appears VISUALLY in the scene. Focus on:
   - Settings, environments, lighting
   - People, their actions, expressions, clothing
   - Objects, architecture, symbols
   - Camera movement (zoom, pan, tracking shot)
   - DO NOT include any text, words, titles, labels, or written content

2. "narration": The voice-over script for this scene (${minWords}-${maxWords} words). Make it engaging for 7th graders.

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
    // Build prompt for Sora - combining visuals + narration for audio
    const prompt = `${STYLE} style video. ${visualDescription}

The narrator speaks: "${narration}"

High quality, smooth camera movement, professional educational documentary. No text or words visible on screen.`;

    console.log(`    Submitting to Sora API...`);

    // Create video generation request
    let video = await openai.videos.create({
        model: 'sora-2',
        prompt: prompt,
        size: '1280x720',
        seconds: String(duration) // 4, 8, or 12 seconds
    });

    console.log(`    Video ID: ${video.id}`);

    // Poll for completion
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

    console.log(''); // New line after progress

    if (video.status === 'failed') {
        const errorMsg = (video as any).error?.message || 'Video generation failed';
        throw new Error(errorMsg);
    }

    // Download the video content
    console.log(`    Downloading video...`);
    const content = await openai.videos.downloadContent(video.id);
    const arrayBuffer = await content.arrayBuffer();

    // Save to file
    const outputDir = path.join(process.cwd(), 'output', 'civics_sora');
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

    // Step 1: Generate Storyboard
    console.log('Step 1: Generating storyboard with Gemini...');
    const scenes = await generateStoryboard(
        config.topic,
        config.context,
        config.objective,
        config.durationMinutes,
        config.sceneDurationSeconds
    );
    console.log(`  Generated ${scenes.length} scenes\n`);

    // Preview scenes
    scenes.forEach((scene, idx) => {
        const wordCount = scene.narration.split(' ').length;
        console.log(`  Scene ${idx + 1}: ${scene.visual_description.substring(0, 60)}...`);
        console.log(`    Narration (${wordCount} words): "${scene.narration.substring(0, 50)}..."\n`);
    });

    // Step 2: Generate Videos with Sora
    console.log('\nStep 2: Generating videos with Sora (this will take a while)...\n');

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

            // Rate limiting between generations
            if (i < scenes.length - 1) {
                console.log(`    Waiting 5s before next scene...\n`);
                await sleep(5000);
            }
        } catch (error: any) {
            console.error(`    FAILED: ${error.message}\n`);
            // Continue with next scene
        }
    }

    // Save output
    const outputDir = path.join(process.cwd(), 'output', 'civics_sora');
    fs.mkdirSync(outputDir, { recursive: true });

    const outputPath = path.join(outputDir, `${config.filename}.json`);
    const output = {
        title: config.title,
        standard: 'SS.7.CG.1.1',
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
    console.log('  7TH GRADE CIVICS LESSON GENERATOR');
    console.log('  Standard: SS.7.CG.1.1 - Ancient Influences on American Government');
    console.log('  Provider: OpenAI Sora 2 (with audio)');
    console.log('  Scene Duration: 12 seconds (max for Sora)');
    console.log(`  Videos: ${VIDEOS.length} x 4-minute videos (20 scenes each)`);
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

            // Delay between videos
            if (i < VIDEOS.length - 1) {
                console.log('\nWaiting 10 seconds before next video...\n');
                await sleep(10000);
            }
        } catch (error: any) {
            console.error(`\nFailed to process ${video.title}: ${error.message}`);
        }
    }

    // Summary
    console.log('\n' + '='.repeat(70));
    console.log('  GENERATION COMPLETE');
    console.log('='.repeat(70));

    results.forEach((result, idx) => {
        console.log(`\n${idx + 1}. ${result.title}`);
        console.log(`   Output: ${result.path}`);
        console.log(`   Videos generated: ${result.videoCount}`);
    });

    console.log('\n\nAll videos saved to output/civics_sora/');
    console.log('Each video includes synchronized audio narration.\n');
}

main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
});
