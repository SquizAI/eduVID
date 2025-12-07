// Node.js Script to generate 7th Grade Science: Evolution in MARVEL COMIC BOOK STYLE
// Standard: 7_sci_3.2.7 / SC.7.L.15.2
// Run with: npx tsx scripts/generateEvolutionComic.ts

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

// Marvel Comic Book Style Evolution Videos
const VIDEOS: VideoConfig[] = [
    {
        title: "EVOLUTION UNLEASHED: The Power of Natural Selection",
        filename: "evolution_comic_hero",
        topic: "Genetic Variation, Natural Selection & Evolutionary Outcomes",
        objective: "Synthesize understanding of genetic variation, environmental factors, and natural selection to predict evolutionary outcomes",
        context: `Create an ACTION-PACKED Marvel comic book style video (no text/words visible):

        VISUAL STYLE: Bold comic book panels, dramatic lighting, heroic poses, vibrant colors, action lines, dynamic camera angles like a Marvel movie

        STORY: Present evolution as an EPIC BATTLE where organisms are HEROES fighting to survive!

        Key scenes:
        1. DRAMATIC OPENING - A diverse population of creatures like a superhero team, each with unique powers (traits)
        2. THE CHALLENGE ARRIVES - Environment changes dramatically (like a villain attacking) - ice age, drought, new predators
        3. GENETIC VARIATION as SUPERPOWERS - Show how different traits give different "abilities" - speed, camouflage, strength
        4. THE BATTLE FOR SURVIVAL - Action scenes of organisms using their traits to survive challenges
        5. PASSING ON POWERS - Successful survivors having offspring who inherit their "powers"
        6. THE NEXT GENERATION RISES - New heroes emerge, better adapted, like a new Avengers team
        7. EVOLUTION VICTORIES - Show the transformed population, stronger and more adapted
        8. PREDICTING THE FUTURE - Tease what might happen if environment changes again

        Make it EXCITING like watching X-Men but it's teaching evolution!`,
        durationMinutes: 4,
        sceneDurationSeconds: 12
    }
];

const STYLE = "Marvel comic book style with bold colors, dramatic lighting, action poses, dynamic camera angles, comic book shading, heroic compositions, Jack Kirby inspired visuals";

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

    const prompt = `Create a storyboard for a MARVEL COMIC BOOK STYLE educational video about "${topic}" for 7th graders.

CRITICAL RULES:
1. Generate exactly ${numScenes} scenes
2. NO TEXT/WORDS visible - this is pure visual storytelling like a comic book come to life
3. Each narration must be ${minWords}-${maxWords} words, delivered like an EPIC narrator (think Stan Lee!)
4. Learning objective: "${objective}"

VISUAL STYLE: ${STYLE}

${context}

For each scene provide:
1. "visual_description": EPIC comic book visuals:
   - Bold, saturated colors (reds, blues, electric greens)
   - Dramatic lighting with rim lights and lens flares
   - Dynamic poses and action lines
   - Split-screen comic panel transitions
   - Heroic low-angle shots
   - NO TEXT, speech bubbles, or written words visible

2. "narration": Epic voice-over like a Marvel movie trailer narrator. Dramatic, exciting, but educational! Make 7th graders feel like they're watching a superhero movie while learning science.

Return as JSON array with "visual_description" and "narration" keys.`;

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
    const prompt = `MARVEL COMIC BOOK STYLE animation. ${STYLE}.

${visualDescription}

The narrator speaks dramatically like a Marvel movie trailer: "${narration}"

Cinematic comic book visuals, bold saturated colors, dynamic camera movements, heroic compositions, dramatic lighting with rim lights. Animation style like Spider-Verse or comic book panels coming to life. NO text or words visible on screen.`;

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

    const outputDir = path.join(process.cwd(), 'output', 'evolution_comic');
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

    console.log('Step 1: Generating EPIC storyboard...');
    const scenes = await generateStoryboard(
        config.topic,
        config.context,
        config.objective,
        config.durationMinutes,
        config.sceneDurationSeconds
    );
    console.log(`  Generated ${scenes.length} HEROIC scenes!\n`);

    scenes.forEach((scene, idx) => {
        const wordCount = scene.narration.split(' ').length;
        console.log(`  Scene ${idx + 1}: ${scene.visual_description.substring(0, 60)}...`);
        console.log(`    Narration (${wordCount} words): "${scene.narration.substring(0, 50)}..."\n`);
    });

    console.log('\nStep 2: Generating COMIC BOOK videos with Sora...\n');

    for (let i = 0; i < scenes.length; i++) {
        const scene = scenes[i];
        console.log(`  Scene ${i + 1}/${scenes.length}: ASSEMBLING...`);

        try {
            scene.videoUrl = await generateVideoWithSora(
                scene.visual_description,
                scene.narration,
                config.sceneDurationSeconds
            );
            console.log(`    EXCELSIOR! Scene complete!\n`);

            if (i < scenes.length - 1) {
                console.log(`    Waiting 5s before next scene...\n`);
                await sleep(5000);
            }
        } catch (error: any) {
            console.error(`    FAILED: ${error.message}\n`);
        }
    }

    const outputDir = path.join(process.cwd(), 'output', 'evolution_comic');
    fs.mkdirSync(outputDir, { recursive: true });

    const outputPath = path.join(outputDir, `${config.filename}.json`);
    const output = {
        title: config.title,
        standard: '7_sci_3.2.7 / SC.7.L.15.2',
        objective: config.objective,
        style: 'Marvel Comic Book',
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
    console.log('  EVOLUTION UNLEASHED - MARVEL COMIC BOOK STYLE');
    console.log('  Standard: 7_sci_3.2.7 / SC.7.L.15.2');
    console.log('  Style: EPIC COMIC BOOK ACTION!');
    console.log('  Provider: OpenAI Sora 2 (with audio)');
    console.log('='.repeat(70) + '\n');

    console.log('  "With great GENETIC VARIATION comes great ADAPTABILITY!"');
    console.log('                                    - Science Stan Lee\n');

    for (const video of VIDEOS) {
        try {
            await processVideo(video);
        } catch (error: any) {
            console.error(`Failed: ${error.message}`);
        }
    }

    console.log('\n' + '='.repeat(70));
    console.log('  EXCELSIOR! Generation complete!');
    console.log('  Videos saved to: output/evolution_comic/');
    console.log('='.repeat(70) + '\n');
}

main().catch(console.error);
