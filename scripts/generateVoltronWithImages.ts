// VOLTRON SCIENCE VIDEO - Image-to-Video Workflow
// Step 1: Generate high-quality images with Nano Banana (Gemini 2.5 Flash Image)
// Step 2: Animate images with Kling via FAL (more reliable than Sora)
// Run with: npx tsx scripts/generateVoltronWithImages.ts

import { GoogleGenAI, Type, Modality } from "@google/genai";
import * as fal from '@fal-ai/serverless-client';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const GOOGLE_API_KEY = process.env.GEMINI_API_KEY || process.env.API_KEY;
const FAL_API_KEY = process.env.FAL_API_KEY;

if (!GOOGLE_API_KEY) {
    console.error('Missing GEMINI_API_KEY in .env.local');
    process.exit(1);
}

if (!FAL_API_KEY) {
    console.error('Missing FAL_API_KEY in .env.local');
    process.exit(1);
}

// Configure FAL
fal.config({ credentials: FAL_API_KEY });

const ai = new GoogleGenAI({ apiKey: GOOGLE_API_KEY });

interface Scene {
    visual_description: string;
    narration: string;
    scene_type: string;
    imageBase64?: string;
    videoUrl?: string;
}

// VOLTRON Style
const STYLE = "1980s Voltron mecha anime style, colorful giant robots, bright energy beams, dramatic space backgrounds, cel animation, heroic robot poses, glowing power cores, vibrant colors, cosmic star fields, educational diagram elements";

const CONFIG = {
    title: "MATH DEFENDERS: Vertical Angles",
    filename: "voltron_vertical_angles_IMAGE_TO_VIDEO",
    topic: "Proving Vertical Angles are Congruent",
    numScenes: 3,
    sceneDurationSeconds: 5, // Kling supports 5s
};

// Step 1: Generate storyboard with Gemini
async function generateStoryboard(): Promise<Scene[]> {
    console.log('\n[1/3] Generating storyboard with Gemini 2.5 Flash...');

    const prompt = `Create ${CONFIG.numScenes} scenes for a VOLTRON-style educational video teaching "${CONFIG.topic}".

VISUAL STYLE: ${STYLE}

CREATE EXACTLY 3 SCENES with these requirements:
- NO TEXT visible in any scene - pure visual anime/robot animation
- Educational math concepts shown as glowing energy patterns
- Family-friendly heroic robots

SCENE 1 (HOOK):
- Giant Math Defender robots in space detect intersecting energy beams
- Two glowing lines cross, forming 4 angles
- Dramatic reveal of the geometric pattern

SCENE 2 (TEACH):
- Close-up of the intersection showing all 4 angles clearly
- Opposite angles glow the same color (showing they're equal)
- Visual demonstration: angles 1 & 3 glow blue, angles 2 & 4 glow red

SCENE 3 (PROVE):
- Show the proof visually: adjacent angles on a straight line = 180 degrees
- Robot victory pose with glowing theorem symbol
- "Vertical Angles = Congruent" shown as energy symbol

For each scene provide:
- "scene_type": "hook", "teach", or "prove"
- "visual_description": Detailed Voltron-style scene description for image generation (NO text)
- "narration": 12-15 word narration for voiceover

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
                        scene_type: { type: Type.STRING }
                    },
                    required: ['visual_description', 'narration', 'scene_type']
                }
            }
        }
    });

    const scenes = JSON.parse(response.text || '[]');
    console.log(`   Generated ${scenes.length} scenes`);
    return scenes;
}

// Step 2: Generate images with Nano Banana (Gemini 2.5 Flash Image)
async function generateImage(scene: Scene, sceneIndex: number): Promise<string> {
    console.log(`\n   Generating image for Scene ${sceneIndex + 1} [${scene.scene_type.toUpperCase()}]...`);

    const imagePrompt = `${STYLE}. ${scene.visual_description}. High quality anime illustration, vibrant colors, dramatic lighting, 16:9 aspect ratio, no text or words.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-preview-image-generation',
            contents: [{ parts: [{ text: imagePrompt }] }],
            config: {
                responseModalities: [Modality.TEXT, Modality.IMAGE],
            },
        });

        // Extract image from response
        const parts = response.candidates?.[0]?.content?.parts;
        if (parts) {
            for (const part of parts) {
                if (part.inlineData?.data) {
                    console.log(`   Image generated successfully`);
                    return part.inlineData.data;
                }
            }
        }
        throw new Error('No image data in response');
    } catch (error: any) {
        console.error(`   Image generation failed: ${error.message}`);
        throw error;
    }
}

// Step 3: Animate image with Kling via FAL
async function animateImage(
    imageBase64: string,
    scene: Scene,
    sceneIndex: number
): Promise<string> {
    console.log(`\n   Animating Scene ${sceneIndex + 1} with Kling...`);

    const animationPrompt = `Smooth camera movement, subtle animation. ${scene.visual_description}. Anime style motion, glowing effects pulse gently.`;

    try {
        // Convert base64 to data URL for FAL
        const imageDataUrl = `data:image/png;base64,${imageBase64}`;

        const result = await fal.subscribe('fal-ai/kling-video/v2.1/standard/image-to-video', {
            input: {
                prompt: animationPrompt,
                image_url: imageDataUrl,
                duration: '5',
                aspect_ratio: '16:9',
            },
            logs: false,
            onQueueUpdate: (update: any) => {
                if (update.status === 'IN_PROGRESS') {
                    process.stdout.write('.');
                }
            },
        }) as any;

        if (result?.video?.url) {
            console.log(`\n   Video generated: ${result.video.url}`);
            return result.video.url;
        }

        throw new Error('No video URL in response');
    } catch (error: any) {
        console.error(`\n   Animation failed: ${error.message}`);
        throw error;
    }
}

// Download video from URL
async function downloadVideo(url: string, filepath: string): Promise<void> {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Failed to download: ${response.status}`);
    }
    const buffer = await response.arrayBuffer();
    fs.writeFileSync(filepath, Buffer.from(buffer));
}

function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
    console.log('\n' + '='.repeat(70));
    console.log('  VOLTRON MATH DEFENDERS - Image-to-Video Workflow');
    console.log('  Image Gen: Gemini 2.5 Flash Image (Nano Banana)');
    console.log('  Video Gen: Kling 2.1 via FAL');
    console.log('='.repeat(70));

    // Create output directory
    const outputDir = path.join(process.cwd(), 'output', 'voltron_i2v');
    fs.mkdirSync(outputDir, { recursive: true });

    // Step 1: Generate storyboard
    const scenes = await generateStoryboard();

    scenes.forEach((scene, idx) => {
        console.log(`\n  Scene ${idx + 1} [${scene.scene_type.toUpperCase()}]:`);
        console.log(`    Visual: ${scene.visual_description.substring(0, 60)}...`);
        console.log(`    Narration: "${scene.narration}"`);
    });

    // Step 2: Generate images
    console.log('\n[2/3] Generating images with Nano Banana...');

    for (let i = 0; i < scenes.length; i++) {
        try {
            scenes[i].imageBase64 = await generateImage(scenes[i], i);

            // Save image
            const imagePath = path.join(outputDir, `scene_${i + 1}_image.png`);
            fs.writeFileSync(imagePath, Buffer.from(scenes[i].imageBase64!, 'base64'));
            console.log(`   Saved: ${imagePath}`);

            // Rate limit
            if (i < scenes.length - 1) {
                await sleep(2000);
            }
        } catch (error: any) {
            console.error(`   Scene ${i + 1} image failed: ${error.message}`);
        }
    }

    // Step 3: Animate images
    console.log('\n[3/3] Animating images with Kling...');

    for (let i = 0; i < scenes.length; i++) {
        if (!scenes[i].imageBase64) {
            console.log(`   Skipping Scene ${i + 1} - no image`);
            continue;
        }

        try {
            const videoUrl = await animateImage(scenes[i].imageBase64!, scenes[i], i);
            scenes[i].videoUrl = videoUrl;

            // Download video
            const videoPath = path.join(outputDir, `scene_${i + 1}_video.mp4`);
            await downloadVideo(videoUrl, videoPath);
            console.log(`   Saved: ${videoPath}`);

            // Rate limit between videos
            if (i < scenes.length - 1) {
                console.log(`   Waiting 10s before next scene...`);
                await sleep(10000);
            }
        } catch (error: any) {
            console.error(`   Scene ${i + 1} animation failed: ${error.message}`);
        }
    }

    // Save manifest
    const manifest = {
        title: CONFIG.title,
        topic: CONFIG.topic,
        imageProvider: 'Gemini 2.5 Flash Image (Nano Banana)',
        videoProvider: 'Kling 2.1 via FAL',
        workflow: 'Image-to-Video',
        generatedAt: new Date().toISOString(),
        scenes: scenes.map((s, idx) => ({
            sceneNumber: idx + 1,
            sceneType: s.scene_type,
            visualDescription: s.visual_description,
            narration: s.narration,
            hasImage: !!s.imageBase64,
            videoUrl: s.videoUrl
        }))
    };

    fs.writeFileSync(
        path.join(outputDir, `${CONFIG.filename}.json`),
        JSON.stringify(manifest, null, 2)
    );

    // Generate FFmpeg concat file
    const videoPaths = scenes
        .filter(s => s.videoUrl)
        .map((_, i) => `file 'scene_${i + 1}_video.mp4'`);

    if (videoPaths.length > 0) {
        fs.writeFileSync(path.join(outputDir, 'scenes.txt'), videoPaths.join('\n'));
        console.log(`\nTo stitch: cd output/voltron_i2v && ffmpeg -f concat -safe 0 -i scenes.txt -c copy final.mp4`);
    }

    console.log('\n' + '='.repeat(70));
    console.log('  COMPLETE!');
    console.log(`  Output: ${outputDir}`);
    console.log('='.repeat(70) + '\n');
}

main().catch(console.error);
