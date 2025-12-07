// Fal.ai Video Providers - Access to Kling, Hailuo/Minimax, Luma Dream Machine
import { fal } from "@fal-ai/client";
import type { IVideoProvider, VideoGenerationParams, VideoGenerationResult, ProgressCallback } from './videoProviders';

// Initialize Fal client with API key
function initFalClient() {
    const apiKey = localStorage.getItem('eduVid-falApiKey') || process.env.FAL_API_KEY;
    if (!apiKey) {
        throw new Error("Fal.ai API key not set. Please add it in Settings.");
    }
    fal.config({ credentials: apiKey });
}

// Helper to upload base64 image to Fal storage
async function uploadImageToFal(base64Data: string): Promise<string> {
    // Convert base64 to blob
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'image/png' });
    const file = new File([blob], 'frame.png', { type: 'image/png' });

    // Upload to Fal storage
    const url = await fal.storage.upload(file);
    return url;
}

// Build enhanced prompt for educational video
function buildEducationalPrompt(params: VideoGenerationParams): string {
    const { startDescription, endDescription, style, characterDescription, script } = params;

    let prompt = `Educational video for 7th grade students. Style: ${style}.`;

    if (characterDescription) {
        prompt += ` Character: ${characterDescription}.`;
    }

    prompt += ` Scene begins: ${startDescription}. Scene ends: ${endDescription}.`;

    if (script) {
        prompt += ` The narration says: "${script}"`;
    }

    // Add cinematic enhancements for better quality
    prompt += ` High quality, smooth motion, professional educational documentary style, clear visuals, engaging for students.`;

    return prompt;
}

// =====================================================
// KLING AI PROVIDER - Best for long-form, realistic physics
// =====================================================
export class KlingProvider implements IVideoProvider {
    async generateVideo(
        params: VideoGenerationParams,
        onProgress: ProgressCallback
    ): Promise<VideoGenerationResult> {
        initFalClient();

        onProgress('Preparing video generation with Kling 2.1...', 5);

        const prompt = buildEducationalPrompt(params);
        const duration = params.duration && params.duration <= 10 ? String(params.duration) : "10";
        const aspectRatio = params.aspectRatio === '9:16' ? '9:16' : '16:9';

        try {
            let input: any = {
                prompt,
                duration,
                aspect_ratio: aspectRatio,
            };

            // If we have a start image, use image-to-video
            if (params.startImageB64) {
                onProgress('Uploading reference image...', 10);
                const imageUrl = await uploadImageToFal(params.startImageB64);
                input.image_url = imageUrl;
            }

            onProgress('Generating video with Kling 2.1...', 15);

            const result = await fal.subscribe("fal-ai/kling-video/v2/master/image-to-video", {
                input,
                logs: true,
                onQueueUpdate: (update) => {
                    if (update.status === "IN_PROGRESS") {
                        const progress = 15 + Math.min(75, (update.logs?.length || 0) * 5);
                        onProgress(`Generating: ${update.status}`, progress);
                    } else if (update.status === "IN_QUEUE") {
                        onProgress(`In queue: position ${update.position || 'unknown'}`, 12);
                    }
                },
            });

            onProgress('Processing video...', 90);

            const videoUrl = result.data?.video?.url;
            if (!videoUrl) {
                throw new Error('No video URL received from Kling');
            }

            onProgress('Complete!', 100);

            return {
                url: videoUrl,
                videoObject: result.data,
            };
        } catch (error: any) {
            console.error('Kling video generation error:', error);
            throw new Error(`Kling video generation failed: ${error.message}`);
        }
    }

    supportsExtension(): boolean {
        return false;
    }
}

// =====================================================
// HAILUO/MINIMAX PROVIDER - Best for character consistency
// =====================================================
export class HailuoProvider implements IVideoProvider {
    async generateVideo(
        params: VideoGenerationParams,
        onProgress: ProgressCallback
    ): Promise<VideoGenerationResult> {
        initFalClient();

        onProgress('Preparing video generation with Hailuo 02...', 5);

        const prompt = buildEducationalPrompt(params);
        const duration = params.duration && params.duration <= 6 ? "6" : "10";
        const resolution = params.resolution === '1080p' ? '1080p' : '720p';

        try {
            let input: any = {
                prompt,
                duration,
                resolution,
            };

            // If we have a start image, use image-to-video
            if (params.startImageB64) {
                onProgress('Uploading reference image...', 10);
                const imageUrl = await uploadImageToFal(params.startImageB64);
                input.image_url = imageUrl;
            }

            onProgress('Generating video with Hailuo 02...', 15);

            const result = await fal.subscribe("fal-ai/minimax-video/image-to-video", {
                input,
                logs: true,
                onQueueUpdate: (update) => {
                    if (update.status === "IN_PROGRESS") {
                        const progress = 15 + Math.min(75, (update.logs?.length || 0) * 5);
                        onProgress(`Generating: ${update.status}`, progress);
                    } else if (update.status === "IN_QUEUE") {
                        onProgress(`In queue: position ${update.position || 'unknown'}`, 12);
                    }
                },
            });

            onProgress('Processing video...', 90);

            const videoUrl = result.data?.video?.url;
            if (!videoUrl) {
                throw new Error('No video URL received from Hailuo');
            }

            onProgress('Complete!', 100);

            return {
                url: videoUrl,
                videoObject: result.data,
            };
        } catch (error: any) {
            console.error('Hailuo video generation error:', error);
            throw new Error(`Hailuo video generation failed: ${error.message}`);
        }
    }

    supportsExtension(): boolean {
        return false;
    }
}

// =====================================================
// MINIMAX PROVIDER - Direct Minimax with more options
// =====================================================
export class MinimaxProvider implements IVideoProvider {
    async generateVideo(
        params: VideoGenerationParams,
        onProgress: ProgressCallback
    ): Promise<VideoGenerationResult> {
        initFalClient();

        onProgress('Preparing video generation with Minimax...', 5);

        const prompt = buildEducationalPrompt(params);

        try {
            let input: any = {
                prompt,
                prompt_optimizer: true, // Minimax has built-in prompt enhancement
            };

            // If we have a start image, use image-to-video endpoint
            if (params.startImageB64) {
                onProgress('Uploading reference image...', 10);
                const imageUrl = await uploadImageToFal(params.startImageB64);
                input.image_url = imageUrl;
            }

            onProgress('Generating video with Minimax...', 15);

            const endpoint = params.startImageB64
                ? "fal-ai/minimax-video/image-to-video"
                : "fal-ai/minimax-video";

            const result = await fal.subscribe(endpoint, {
                input,
                logs: true,
                onQueueUpdate: (update) => {
                    if (update.status === "IN_PROGRESS") {
                        const progress = 15 + Math.min(75, (update.logs?.length || 0) * 5);
                        onProgress(`Generating: ${update.status}`, progress);
                    } else if (update.status === "IN_QUEUE") {
                        onProgress(`In queue: position ${update.position || 'unknown'}`, 12);
                    }
                },
            });

            onProgress('Processing video...', 90);

            const videoUrl = result.data?.video?.url;
            if (!videoUrl) {
                throw new Error('No video URL received from Minimax');
            }

            onProgress('Complete!', 100);

            return {
                url: videoUrl,
                videoObject: result.data,
            };
        } catch (error: any) {
            console.error('Minimax video generation error:', error);
            throw new Error(`Minimax video generation failed: ${error.message}`);
        }
    }

    supportsExtension(): boolean {
        return false;
    }
}

// =====================================================
// LUMA DREAM MACHINE PROVIDER - Good for creative/artistic
// =====================================================
export class LumaProvider implements IVideoProvider {
    async generateVideo(
        params: VideoGenerationParams,
        onProgress: ProgressCallback
    ): Promise<VideoGenerationResult> {
        initFalClient();

        onProgress('Preparing video generation with Luma Dream Machine...', 5);

        const prompt = buildEducationalPrompt(params);
        const aspectRatio = params.aspectRatio === '9:16' ? '9:16' : '16:9';

        try {
            let input: any = {
                prompt,
                aspect_ratio: aspectRatio,
                loop: false,
            };

            // If we have a start image, use image-to-video
            if (params.startImageB64) {
                onProgress('Uploading reference image...', 10);
                const imageUrl = await uploadImageToFal(params.startImageB64);
                input.image_url = imageUrl;
            }

            // If we have both start and end images, use keyframes
            if (params.startImageB64 && params.endImageB64) {
                onProgress('Uploading end frame...', 12);
                const endImageUrl = await uploadImageToFal(params.endImageB64);
                input.end_image_url = endImageUrl;
            }

            onProgress('Generating video with Luma Dream Machine...', 15);

            const result = await fal.subscribe("fal-ai/luma-dream-machine/image-to-video", {
                input,
                logs: true,
                onQueueUpdate: (update) => {
                    if (update.status === "IN_PROGRESS") {
                        const progress = 15 + Math.min(75, (update.logs?.length || 0) * 5);
                        onProgress(`Generating: ${update.status}`, progress);
                    } else if (update.status === "IN_QUEUE") {
                        onProgress(`In queue: position ${update.position || 'unknown'}`, 12);
                    }
                },
            });

            onProgress('Processing video...', 90);

            const videoUrl = result.data?.video?.url;
            if (!videoUrl) {
                throw new Error('No video URL received from Luma');
            }

            onProgress('Complete!', 100);

            return {
                url: videoUrl,
                videoObject: result.data,
            };
        } catch (error: any) {
            console.error('Luma video generation error:', error);
            throw new Error(`Luma video generation failed: ${error.message}`);
        }
    }

    supportsExtension(): boolean {
        return false;
    }
}

// =====================================================
// LTX VIDEO PROVIDER - Fast, open source quality
// =====================================================
export class LTXVideoProvider implements IVideoProvider {
    async generateVideo(
        params: VideoGenerationParams,
        onProgress: ProgressCallback
    ): Promise<VideoGenerationResult> {
        initFalClient();

        onProgress('Preparing video generation with LTX Video...', 5);

        const prompt = buildEducationalPrompt(params);

        try {
            let input: any = {
                prompt,
                num_frames: 121, // ~5 seconds at 24fps
                negative_prompt: "blurry, low quality, distorted, ugly, bad anatomy",
            };

            // If we have a start image, use image-to-video
            if (params.startImageB64) {
                onProgress('Uploading reference image...', 10);
                const imageUrl = await uploadImageToFal(params.startImageB64);
                input.image_url = imageUrl;
            }

            onProgress('Generating video with LTX Video...', 15);

            const endpoint = params.startImageB64
                ? "fal-ai/ltx-video/image-to-video"
                : "fal-ai/ltx-video";

            const result = await fal.subscribe(endpoint, {
                input,
                logs: true,
                onQueueUpdate: (update) => {
                    if (update.status === "IN_PROGRESS") {
                        const progress = 15 + Math.min(75, (update.logs?.length || 0) * 5);
                        onProgress(`Generating: ${update.status}`, progress);
                    } else if (update.status === "IN_QUEUE") {
                        onProgress(`In queue: position ${update.position || 'unknown'}`, 12);
                    }
                },
            });

            onProgress('Processing video...', 90);

            const videoUrl = result.data?.video?.url;
            if (!videoUrl) {
                throw new Error('No video URL received from LTX Video');
            }

            onProgress('Complete!', 100);

            return {
                url: videoUrl,
                videoObject: result.data,
            };
        } catch (error: any) {
            console.error('LTX Video generation error:', error);
            throw new Error(`LTX Video generation failed: ${error.message}`);
        }
    }

    supportsExtension(): boolean {
        return false;
    }
}
