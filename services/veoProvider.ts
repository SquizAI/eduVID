// Google Veo 3.1 Video Provider
// Uses the official generateVideos API with async polling
import { GoogleGenAI } from '@google/genai';
import type { IVideoProvider, VideoGenerationParams, VideoGenerationResult, ProgressCallback } from './videoProviders';

export class VeoProvider implements IVideoProvider {
    private ai: GoogleGenAI;

    constructor() {
        // Check for BYOK (bring-your-own-key) first
        const byokKey = typeof window !== 'undefined' ? localStorage.getItem('eduVid-googleApiKey') : null;
        const apiKey = byokKey || process.env.API_KEY || process.env.GEMINI_API_KEY;

        if (!apiKey) {
            throw new Error("Google API key not configured. Please add your API key in Settings.");
        }

        this.ai = new GoogleGenAI({ apiKey });
    }

    supportsExtension(): boolean {
        return true; // Veo 3.1 supports video extension
    }

    async generateVideo(
        params: VideoGenerationParams,
        onProgress: ProgressCallback
    ): Promise<VideoGenerationResult> {
        const {
            startDescription,
            endDescription,
            startImageB64,
            endImageB64,
            style,
            characterDescription,
            duration = 8,
            resolution = '720p',
            aspectRatio = '16:9'
        } = params;

        onProgress('Initializing Veo 3.1...', 5);

        const promptBase = `${style} style. ${characterDescription ? `Featuring ${characterDescription}. ` : ''}`;
        const fullPrompt = `${promptBase}${startDescription}. Then: ${endDescription}`;

        // Build the generation config
        const config: any = {
            aspectRatio: aspectRatio,
            resolution: resolution,
        };

        // Use veo-3.1-generate-preview for highest quality, or veo-3.1-fast-generate-preview for speed
        const modelName = 'veo-3.1-generate-preview';

        onProgress('Starting video generation...', 10);

        let operation: any;

        try {
            if (startImageB64 && endImageB64) {
                // Interpolation mode: first and last frames
                operation = await this.ai.models.generateVideos({
                    model: modelName,
                    prompt: fullPrompt,
                    image: {
                        imageBytes: startImageB64,
                        mimeType: 'image/png',
                    },
                    config: {
                        ...config,
                        lastFrame: {
                            imageBytes: endImageB64,
                            mimeType: 'image/png',
                        },
                    },
                });
            } else if (startImageB64) {
                // Image-to-video mode: single starting image
                operation = await this.ai.models.generateVideos({
                    model: modelName,
                    prompt: `${promptBase}${endDescription}`,
                    image: {
                        imageBytes: startImageB64,
                        mimeType: 'image/png',
                    },
                    config,
                });
            } else {
                // Text-to-video mode
                operation = await this.ai.models.generateVideos({
                    model: modelName,
                    prompt: fullPrompt,
                    config,
                });
            }
        } catch (error: any) {
            console.error('Veo generation start error:', error);
            throw new Error(`Failed to start video generation: ${error.message}`);
        }

        // Poll for completion
        onProgress('Generating video...', 15);

        let pollCount = 0;
        const maxPolls = 120; // 10 minutes max (5s * 120)

        while (!operation.done && pollCount < maxPolls) {
            await this.sleep(5000);
            pollCount++;

            const progress = 15 + Math.min(70, Math.floor((pollCount / maxPolls) * 70));
            onProgress(`Generating video... (${Math.floor((pollCount / maxPolls) * 100)}%)`, progress);

            try {
                operation = await this.ai.operations.getVideosOperation({
                    operation: operation,
                });
            } catch (error: any) {
                console.error('Poll error:', error);
                // Continue polling even on transient errors
            }
        }

        if (!operation.done) {
            throw new Error('Video generation timed out after 10 minutes');
        }

        if (operation.error) {
            throw new Error(`Video generation failed: ${JSON.stringify(operation.error)}`);
        }

        onProgress('Downloading video...', 90);

        // Download the generated video
        const generatedVideo = operation.response?.generatedVideos?.[0];
        if (!generatedVideo?.video) {
            throw new Error('No video data in completed operation');
        }

        try {
            await this.ai.files.download({
                file: generatedVideo.video,
                downloadPath: undefined, // Will get video bytes
            });

            // Convert to data URL
            const videoBytes = generatedVideo.video.videoBytes;
            if (!videoBytes) {
                throw new Error('No video bytes received');
            }

            const dataUrl = `data:video/mp4;base64,${this.arrayBufferToBase64(videoBytes)}`;

            onProgress('Complete!', 100);

            return {
                url: dataUrl,
                videoObject: generatedVideo.video // Save for potential extension
            };
        } catch (downloadError: any) {
            console.error('Download error:', downloadError);

            // Fallback: Try to get video from URI if available
            if (generatedVideo.video.uri) {
                const dataUrl = await this.downloadFromUri(generatedVideo.video.uri);
                onProgress('Complete!', 100);
                return {
                    url: dataUrl,
                    videoObject: generatedVideo.video
                };
            }

            throw new Error(`Failed to download video: ${downloadError.message}`);
        }
    }

    async extendVideo(
        videoObject: any,
        prompt: string,
        onProgress: ProgressCallback
    ): Promise<VideoGenerationResult> {
        onProgress('Initializing video extension...', 5);

        const modelName = 'veo-3.1-generate-preview';

        onProgress('Submitting extension request...', 10);

        let operation: any;

        try {
            operation = await this.ai.models.generateVideos({
                model: modelName,
                video: videoObject,
                prompt: prompt,
                config: {
                    numberOfVideos: 1,
                    resolution: '720p', // Extension only supports 720p
                },
            });
        } catch (error: any) {
            console.error('Veo extension start error:', error);
            throw new Error(`Failed to start video extension: ${error.message}`);
        }

        // Poll for completion
        let pollCount = 0;
        const maxPolls = 120;

        while (!operation.done && pollCount < maxPolls) {
            await this.sleep(5000);
            pollCount++;

            const progress = 10 + Math.min(75, Math.floor((pollCount / maxPolls) * 75));
            onProgress(`Extending video... (${Math.floor((pollCount / maxPolls) * 100)}%)`, progress);

            try {
                operation = await this.ai.operations.getVideosOperation({
                    operation: operation,
                });
            } catch (error: any) {
                console.error('Poll error:', error);
            }
        }

        if (!operation.done) {
            throw new Error('Video extension timed out after 10 minutes');
        }

        if (operation.error) {
            throw new Error(`Video extension failed: ${JSON.stringify(operation.error)}`);
        }

        onProgress('Downloading extended video...', 90);

        const generatedVideo = operation.response?.generatedVideos?.[0];
        if (!generatedVideo?.video) {
            throw new Error('No video data in completed extension');
        }

        try {
            await this.ai.files.download({
                file: generatedVideo.video,
                downloadPath: undefined,
            });

            const videoBytes = generatedVideo.video.videoBytes;
            if (!videoBytes) {
                throw new Error('No video bytes received');
            }

            const dataUrl = `data:video/mp4;base64,${this.arrayBufferToBase64(videoBytes)}`;

            onProgress('Extension complete!', 100);

            return {
                url: dataUrl,
                videoObject: generatedVideo.video
            };
        } catch (downloadError: any) {
            if (generatedVideo.video.uri) {
                const dataUrl = await this.downloadFromUri(generatedVideo.video.uri);
                onProgress('Extension complete!', 100);
                return {
                    url: dataUrl,
                    videoObject: generatedVideo.video
                };
            }
            throw new Error(`Failed to download extended video: ${downloadError.message}`);
        }
    }

    private async downloadFromUri(uri: string): Promise<string> {
        const apiKey = typeof window !== 'undefined'
            ? localStorage.getItem('eduVid-googleApiKey') || process.env.API_KEY || process.env.GEMINI_API_KEY
            : process.env.API_KEY || process.env.GEMINI_API_KEY;

        const downloadUrl = uri.includes('?')
            ? `${uri}&key=${apiKey}`
            : `${uri}?key=${apiKey}`;

        const response = await fetch(downloadUrl);
        if (!response.ok) {
            throw new Error(`Failed to download video: ${response.status} ${response.statusText}`);
        }

        const blob = await response.blob();
        return await this.blobToDataUrl(blob);
    }

    private arrayBufferToBase64(buffer: ArrayBuffer | Uint8Array): string {
        const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return btoa(binary);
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
