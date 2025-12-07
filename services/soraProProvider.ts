// OpenAI Sora 2 Pro Video Provider
import OpenAI from 'openai';
import type { IVideoProvider, VideoGenerationParams, VideoGenerationResult, ProgressCallback } from './videoProviders';

export class SoraProProvider implements IVideoProvider {
    private openai: OpenAI;

    constructor() {
        // Check for BYOK (bring-your-own-key) first
        const byokKey = typeof window !== 'undefined' ? localStorage.getItem('eduVid-openaiApiKey') : null;
        const apiKey = byokKey || process.env.OPENAI_API_KEY;

        if (!apiKey) {
            throw new Error('OpenAI API key not configured. Please add your API key in Settings.');
        }

        this.openai = new OpenAI({
            apiKey,
            dangerouslyAllowBrowser: true // Required for browser usage
        });
    }

    supportsExtension(): boolean {
        return false; // Sora doesn't support video extension yet
    }

    async generateVideo(
        params: VideoGenerationParams,
        onProgress: ProgressCallback
    ): Promise<VideoGenerationResult> {
        const { startDescription, endDescription, startImageB64, style, characterDescription, script, duration = 8, resolution = '720p', aspectRatio = '16:9' } = params;

        onProgress('Preparing Sora 2 Pro generation...', 5);

        // Build a detailed prompt combining descriptions and script (for narration audio)
        const prompt = this.buildPrompt(startDescription, endDescription, style, characterDescription, script);

        // Convert resolution and aspect ratio to Sora size format
        const size = this.getSoraSize(resolution, aspectRatio);

        onProgress('Submitting to Sora 2 Pro API...', 10);

        try {
            // Start video generation
            // Note: Not using input_reference due to strict dimension requirements
            // Sora excels at text-to-video generation without reference images
            let video = await this.openai.videos.create({
                model: 'sora-2-pro', // Using sora-2-pro for highest quality
                prompt: prompt,
                size: size,
                seconds: String(duration), // Support 8, 10, 15, or 20 seconds
            });

            onProgress('Video generation started...', 15);

            // Poll for completion with retry logic for 503 errors
            let progress = video.progress ?? 0;
            let retryCount = 0;
            const maxRetries = 3;

            while (video.status === 'in_progress' || video.status === 'queued') {
                await this.sleep(3000); // Poll every 3 seconds

                try {
                    video = await this.openai.videos.retrieve(video.id);
                    retryCount = 0; // Reset retry count on success
                    progress = video.progress ?? 0;

                    // Map progress from 15-90% during generation
                    const mappedProgress = 15 + Math.floor((progress / 100) * 75);
                    const statusText = video.status === 'queued' ? 'Queued...' : `Generating (${progress.toFixed(0)}%)...`;
                    onProgress(statusText, mappedProgress);
                } catch (error: any) {
                    // Handle 503 Service Unavailable with retry
                    if (error.status === 503 && retryCount < maxRetries) {
                        retryCount++;
                        const backoffDelay = Math.min(1000 * Math.pow(2, retryCount), 10000); // Exponential backoff, max 10s
                        onProgress(`API temporarily unavailable, retrying (${retryCount}/${maxRetries})...`, 15 + Math.floor((progress / 100) * 75));
                        await this.sleep(backoffDelay);
                        continue;
                    }
                    throw error; // Re-throw if not 503 or max retries exceeded
                }
            }

            if (video.status === 'failed') {
                const errorMessage = (video as any).error?.message || 'Video generation failed';
                throw new Error(errorMessage);
            }

            onProgress('Downloading video...', 92);

            // Download the video content
            const content = await this.openai.videos.downloadContent(video.id);
            const arrayBuffer = await content.arrayBuffer();

            onProgress('Converting to data URL...', 95);

            // Convert to data URL (browser-compatible, no Buffer needed)
            const blob = new Blob([arrayBuffer], { type: 'video/mp4' });
            const dataUrl = await this.blobToDataUrl(blob);

            onProgress('Complete!', 100);

            return {
                url: dataUrl,
                videoObject: undefined // Sora doesn't support extension
            };

        } catch (error: any) {
            console.error('Sora Pro generation error:', error);

            // Provide helpful error messages
            if (error.message?.includes('quota')) {
                throw new Error('OpenAI API quota exceeded. Please check your account limits.');
            } else if (error.message?.includes('rate limit')) {
                throw new Error('Rate limit exceeded. Please wait a moment and try again.');
            } else if (error.message?.includes('copyrighted') || error.message?.includes('restricted')) {
                throw new Error('Content restricted: ' + error.message);
            }

            throw error;
        }
    }

    private getSoraSize(resolution: '720p' | '1080p', aspectRatio: '16:9' | '9:16'): string {
        // Sora only supports 16:9 currently
        if (aspectRatio === '9:16') {
            console.warn('Sora does not support 9:16 aspect ratio, falling back to 16:9');
        }

        // Return size in WIDTHxHEIGHT format
        if (resolution === '1080p') {
            return '1920x1080';
        }
        return '1280x720'; // 720p default
    }

    private buildPrompt(start: string, end: string, style: string, character: string, script?: string): string {
        // Build a cinematic prompt that combines all elements including narration script
        let prompt = '';

        // Add visual style
        if (style) {
            prompt += `${style} style. `;
        }

        // Add character context if provided
        if (character) {
            prompt += `Featuring ${character}. `;
        }

        // Combine start and end descriptions with motion
        prompt += `${start} The scene then transitions to: ${end}`;

        // Include narration script for synchronized audio
        if (script) {
            prompt += `. Narration: "${script}"`;
        }

        // Add cinematic guidance for better quality
        prompt += '. Smooth camera movement, professional lighting, high quality.';

        return prompt;
    }

    private base64ToFile(base64: string, mimeType: string): File {
        // Convert base64 to File object for Sora API
        const byteString = atob(base64);
        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);
        for (let i = 0; i < byteString.length; i++) {
            ia[i] = byteString.charCodeAt(i);
        }
        const blob = new Blob([ab], { type: mimeType });
        return new File([blob], 'reference.jpg', { type: mimeType });
    }

    private async blobToDataUrl(blob: Blob): Promise<string> {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    }

    private sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
