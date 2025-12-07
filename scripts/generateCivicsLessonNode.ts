// Node.js Script to generate 7th Grade Civics Lesson: SS.7.CG.1.1
// Run with: npx tsx scripts/generateCivicsLessonNode.ts

import { GoogleGenAI, Type } from "@google/genai";
import { fal } from "@fal-ai/client";
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

const GOOGLE_API_KEY = process.env.GEMINI_API_KEY || process.env.API_KEY;
const FAL_API_KEY = process.env.FAL_API_KEY;

if (!GOOGLE_API_KEY) {
    console.error('❌ Missing GEMINI_API_KEY or API_KEY in .env.local');
    process.exit(1);
}

if (!FAL_API_KEY) {
    console.error('❌ Missing FAL_API_KEY in .env.local');
    process.exit(1);
}

// Initialize clients
const ai = new GoogleGenAI({ apiKey: GOOGLE_API_KEY });
fal.config({ credentials: FAL_API_KEY });

interface Scene {
    start_description: string;
    end_description: string;
    script: string;
    startImageB64?: string;
    endImageB64?: string;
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

const VIDEOS: VideoConfig[] = [
    {
        title: "Video 1: Ancient Greece's Influence on American Government",
        filename: "video1_ancient_greece",
        topic: "Ancient Greece and American Democracy",
        objective: "Explain the influence of ancient Greece on America's constitutional republic",
        context: `Focus on:
        1. Athens and Direct Democracy - citizens voting directly on laws, the Agora as public forum
        2. Greek Philosophers - Plato's Republic, Aristotle's government classifications, Socrates questioning authority
        3. Connections to America - town halls, individual rights, civic duty
        Use engaging visuals showing ancient Athens transforming into modern Washington D.C.
        Make it relatable for 7th graders with clear examples.`,
        durationMinutes: 4,
        sceneDurationSeconds: 10
    },
    {
        title: "Video 2: Ancient Rome's Influence on American Government",
        filename: "video2_ancient_rome",
        topic: "Ancient Rome and the American Republic",
        objective: "Explain the influence of ancient Rome on America's constitutional republic",
        context: `Focus on:
        1. Roman Republic Structure - Senate, separation of powers, elected representatives
        2. Roman Legal Innovations - Twelve Tables, innocent until proven guilty, fair trials
        3. Direct Influences - U.S. Senate name, checks and balances, Latin mottos (E Pluribus Unum), Capitol architecture
        Show visual comparisons between Roman Forum and U.S. Capitol.
        Emphasize the word "Republic" and what it means.`,
        durationMinutes: 4,
        sceneDurationSeconds: 10
    },
    {
        title: "Video 3: Judeo-Christian Ethics & Comparing Ancient to Modern Democracy",
        filename: "video3_comparison_ethics",
        topic: "Foundations of American Values and Government Comparison",
        objective: "Compare democratic principles of ancient Greece and Rome with the United States, and explain how Judeo-Christian ethical ideas influenced America's constitutional republic",
        context: `Focus on:
        1. Judeo-Christian Influences - natural law, equality before God → equality before law, Ten Commandments' influence, individual dignity
        2. Comparison - Greece (direct democracy) vs Rome (republic) vs USA (federal republic)
        3. Synthesis - Founders combined best ideas, created Constitutional Republic, ongoing evolution
        Use a visual comparison chart/Venn diagram style.
        End with "E Pluribus Unum - Out of Many, One" message.`,
        durationMinutes: 4,
        sceneDurationSeconds: 10
    }
];

const STYLE = "Educational Documentary";
const CHARACTER = "A friendly, animated history guide character - a young historian with a tablet showing historical images, wearing casual modern clothes but surrounded by floating historical artifacts";

async function generateStoryboard(
    topic: string,
    context: string,
    objective: string,
    duration: string,
    sceneDuration: number
): Promise<Scene[]> {
    const minWords = Math.floor(sceneDuration * 2.5);
    const maxWords = Math.ceil(sceneDuration * 3);

    const prompt = `Create a storyboard for a comprehensive educational video for a 7th grader on the topic: "${topic}".
    The total video length should be approximately ${duration}. Each scene will be a ${sceneDuration}-second video clip, so calculate the number of scenes accordingly.
    This video must focus on teaching ONE specific learning objective: "${objective}"
    The storyboard should contain enough scenes to thoroughly explain this single concept within the total duration of ${duration}. Every scene should build toward mastering this one objective.
    A consistent character must be present in every scene. The character is described as: "${CHARACTER}". When describing the scenes, make sure to include this character.
    Additional context from the user: "${context}".

    For each scene, provide three pieces of information:
    1. A 'start_description' for the beginning of the ${sceneDuration}-second clip. This describes the first frame.
    2. An 'end_description' for the end of the clip. This describes the last frame and should show a clear transition or action from the start.
    3. A 'script' for the voice-over narration. The script must be engaging for a 7th grader. **CRITICAL RULE: The script MUST be between ${minWords} and ${maxWords} words. This is a hard, non-negotiable limit.** A script outside this range is unusable because it cannot be spoken clearly in a ${sceneDuration}-second video. Do not exceed ${maxWords} words.

    Return the output as a JSON array of objects. Each object must have a "start_description", "end_description", and "script" key.`;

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
                        start_description: { type: Type.STRING },
                        end_description: { type: Type.STRING },
                        script: { type: Type.STRING }
                    },
                    required: ['start_description', 'end_description', 'script']
                }
            }
        }
    });

    const jsonResponse = JSON.parse(response.text || '[]');
    return jsonResponse;
}

async function generateImage(description: string): Promise<string> {
    const enhancedPrompt = `A vibrant and clear educational illustration for a 7th-grade civics class, in a ${STYLE} style. The illustration should be visually appealing and simple to understand. Character: ${CHARACTER}. Scene: ${description}`;

    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: enhancedPrompt,
        config: {
            numberOfImages: 1,
            outputMimeType: 'image/png',
            aspectRatio: '16:9'
        }
    });

    const imageData = response.generatedImages?.[0]?.image?.imageBytes;
    if (!imageData) {
        throw new Error('No image generated');
    }
    return imageData;
}

async function uploadImageToFal(base64Data: string): Promise<string> {
    const byteCharacters = Buffer.from(base64Data, 'base64');
    const blob = new Blob([byteCharacters], { type: 'image/png' });
    const file = new File([blob], 'frame.png', { type: 'image/png' });
    const url = await fal.storage.upload(file);
    return url;
}

async function generateVideo(
    prompt: string,
    imageB64: string,
    duration: number
): Promise<string> {
    const imageUrl = await uploadImageToFal(imageB64);

    const result = await fal.subscribe("fal-ai/kling-video/v2/master/image-to-video", {
        input: {
            prompt: `Educational video. ${prompt} High quality, smooth motion, professional educational documentary style.`,
            image_url: imageUrl,
            duration: String(Math.min(duration, 10)),
            aspect_ratio: '16:9'
        },
        logs: true,
        onQueueUpdate: (update) => {
            if (update.status === "IN_PROGRESS") {
                process.stdout.write('.');
            } else if (update.status === "IN_QUEUE") {
                console.log(`  Queue position: ${update.position || 'unknown'}`);
            }
        },
    });

    const videoUrl = (result.data as any)?.video?.url;
    if (!videoUrl) {
        throw new Error('No video URL received from Kling');
    }
    return videoUrl;
}

async function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function processVideo(config: VideoConfig): Promise<{ scenes: Scene[], outputPath: string }> {
    console.log(`\n${'='.repeat(70)}`);
    console.log(`🎬 ${config.title}`);
    console.log(`${'='.repeat(70)}\n`);

    // Step 1: Generate Storyboard
    console.log('📝 Step 1: Generating storyboard...');
    const scenes = await generateStoryboard(
        config.topic,
        config.context,
        config.objective,
        `${config.durationMinutes} minutes`,
        config.sceneDurationSeconds
    );
    console.log(`   ✅ Generated ${scenes.length} scenes\n`);

    // Print scenes
    scenes.forEach((scene, idx) => {
        console.log(`   Scene ${idx + 1}:`);
        console.log(`   Start: ${scene.start_description.substring(0, 80)}...`);
        console.log(`   Script (${scene.script.split(' ').length} words): ${scene.script.substring(0, 100)}...`);
        console.log('');
    });

    // Step 2: Generate Images for each scene
    console.log('🎨 Step 2: Generating images for each scene...');
    for (let i = 0; i < scenes.length; i++) {
        const scene = scenes[i];
        console.log(`   Scene ${i + 1}/${scenes.length}: Generating start image...`);

        try {
            scene.startImageB64 = await generateImage(scene.start_description);
            console.log(`   ✅ Start image generated`);
            await delay(2000); // Rate limiting

            console.log(`   Scene ${i + 1}/${scenes.length}: Generating end image...`);
            scene.endImageB64 = await generateImage(scene.end_description);
            console.log(`   ✅ End image generated`);
            await delay(2000);
        } catch (error: any) {
            console.error(`   ❌ Image generation failed: ${error.message}`);
            throw error;
        }
    }
    console.log('   ✅ All images generated!\n');

    // Step 3: Generate Videos for each scene
    console.log('🎬 Step 3: Generating videos for each scene...');
    for (let i = 0; i < scenes.length; i++) {
        const scene = scenes[i];
        console.log(`   Scene ${i + 1}/${scenes.length}: Generating video`);

        try {
            const videoPrompt = `Starting scene: ${scene.start_description}. Ending scene: ${scene.end_description}. Narration context: ${scene.script}`;
            scene.videoUrl = await generateVideo(videoPrompt, scene.startImageB64!, config.sceneDurationSeconds);
            console.log(`\n   ✅ Video generated: ${scene.videoUrl}\n`);
            await delay(3000); // Rate limiting between video generations
        } catch (error: any) {
            console.error(`   ❌ Video generation failed: ${error.message}`);
            throw error;
        }
    }
    console.log('   ✅ All videos generated!\n');

    // Save output
    const outputDir = path.join(process.cwd(), 'output', 'civics_lesson');
    fs.mkdirSync(outputDir, { recursive: true });

    const outputPath = path.join(outputDir, `${config.filename}.json`);
    const output = {
        title: config.title,
        standard: 'SS.7.CG.1.1',
        objective: config.objective,
        duration: `${config.durationMinutes} minutes`,
        generatedAt: new Date().toISOString(),
        scenes: scenes.map((s, idx) => ({
            sceneNumber: idx + 1,
            startDescription: s.start_description,
            endDescription: s.end_description,
            script: s.script,
            wordCount: s.script.split(' ').length,
            videoUrl: s.videoUrl
        }))
    };

    fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));
    console.log(`💾 Saved to: ${outputPath}`);

    return { scenes, outputPath };
}

async function main() {
    console.log('\n' + '🏛️'.repeat(35));
    console.log('\n  7th GRADE CIVICS LESSON GENERATOR');
    console.log('  Standard: SS.7.CG.1.1 - Ancient Influences on American Government');
    console.log(`  Generating ${VIDEOS.length} x 4-minute explainer videos\n`);
    console.log('🏛️'.repeat(35) + '\n');

    const results: { title: string; path: string; videoCount: number }[] = [];

    for (let i = 0; i < VIDEOS.length; i++) {
        const video = VIDEOS[i];
        console.log(`\n📹 Processing Video ${i + 1} of ${VIDEOS.length}...`);

        try {
            const { scenes, outputPath } = await processVideo(video);
            results.push({
                title: video.title,
                path: outputPath,
                videoCount: scenes.length
            });

            // Delay between videos
            if (i < VIDEOS.length - 1) {
                console.log('\n⏳ Waiting 5 seconds before next video...\n');
                await delay(5000);
            }
        } catch (error: any) {
            console.error(`\n❌ Failed to process ${video.title}: ${error.message}`);
            console.error('Continuing with next video...\n');
        }
    }

    // Summary
    console.log('\n' + '='.repeat(70));
    console.log('📊 GENERATION COMPLETE - SUMMARY');
    console.log('='.repeat(70));

    results.forEach((result, idx) => {
        console.log(`\n${idx + 1}. ${result.title}`);
        console.log(`   📁 Output: ${result.path}`);
        console.log(`   🎬 Scenes: ${result.videoCount}`);
    });

    console.log('\n\n🎉 All videos generated successfully!');
    console.log('Check the output/civics_lesson/ directory for the generated content.\n');
}

main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
});
