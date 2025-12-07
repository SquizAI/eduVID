// Agentic Lesson Pipeline Orchestrator
// This handles the entire lesson generation flow automatically with intelligent retries and progress tracking

import type { Scene } from '../types';
import { generateStoryboard, generateImage, generateVideo, generateSpeech } from './geminiService';
import { VIDEO_PROVIDER_INFO, type VideoProvider } from './videoProviders';

export type PipelineStage = 'idle' | 'storyboard' | 'images' | 'videos' | 'audio' | 'complete' | 'error';

export interface PipelineProgress {
    stage: PipelineStage;
    stageProgress: number; // 0-100 within current stage
    overallProgress: number; // 0-100 total
    currentScene?: number;
    totalScenes?: number;
    message: string;
    error?: string;
}

export interface PipelineConfig {
    topic: string;
    context: string;
    objectives: string[];
    duration: string;
    character: string;
    style: string;
    sceneDuration: number;
    maxRetries?: number;
    retryDelayMs?: number;
    parallelImages?: boolean;
}

export interface PipelineResult {
    success: boolean;
    storyboard: Scene[];
    error?: string;
}

// Rate limiter to prevent API quota issues
class RateLimiter {
    private lastCallTime: number = 0;
    private minDelayMs: number;

    constructor(minDelayMs: number = 2000) {
        this.minDelayMs = minDelayMs;
    }

    async waitIfNeeded(): Promise<void> {
        const now = Date.now();
        const timeSinceLastCall = now - this.lastCallTime;
        if (timeSinceLastCall < this.minDelayMs) {
            await new Promise(resolve => setTimeout(resolve, this.minDelayMs - timeSinceLastCall));
        }
        this.lastCallTime = Date.now();
    }

    setMinDelay(ms: number) {
        this.minDelayMs = ms;
    }
}

// Exponential backoff retry helper
async function withRetry<T>(
    fn: () => Promise<T>,
    options: { maxRetries: number; initialDelayMs: number; maxDelayMs: number; onRetry?: (attempt: number, error: Error) => void }
): Promise<T> {
    const { maxRetries, initialDelayMs, maxDelayMs, onRetry } = options;
    let lastError: Error = new Error('Unknown error');

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            return await fn();
        } catch (error: any) {
            lastError = error;

            if (attempt < maxRetries) {
                const delay = Math.min(initialDelayMs * Math.pow(2, attempt), maxDelayMs);
                onRetry?.(attempt + 1, error);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
    }

    throw lastError;
}

export class LessonPipeline {
    private config: PipelineConfig | null = null;
    private storyboard: Scene[] = [];
    private rateLimiter: RateLimiter;
    private abortController: AbortController | null = null;
    private onProgress: ((progress: PipelineProgress) => void) | null = null;

    constructor() {
        // Default 2 second delay between API calls
        this.rateLimiter = new RateLimiter(2000);
    }

    // Set progress callback
    setProgressCallback(callback: (progress: PipelineProgress) => void) {
        this.onProgress = callback;
    }

    // Report progress to callback
    private reportProgress(progress: Partial<PipelineProgress>) {
        if (this.onProgress) {
            const fullProgress: PipelineProgress = {
                stage: 'idle',
                stageProgress: 0,
                overallProgress: 0,
                message: '',
                ...progress
            };
            this.onProgress(fullProgress);
        }
    }

    // Calculate overall progress based on stage weights
    private calculateOverallProgress(stage: PipelineStage, stageProgress: number): number {
        const stageWeights = {
            idle: 0,
            storyboard: 10,
            images: 30,
            videos: 50,
            audio: 8,
            complete: 2,
            error: 0
        };

        const stageStarts = {
            idle: 0,
            storyboard: 0,
            images: 10,
            videos: 40,
            audio: 90,
            complete: 98,
            error: 0
        };

        return Math.min(100, stageStarts[stage] + (stageWeights[stage] * stageProgress / 100));
    }

    // Abort the current pipeline run
    abort() {
        if (this.abortController) {
            this.abortController.abort();
            this.abortController = null;
        }
    }

    // Check if pipeline should abort
    private checkAbort() {
        if (this.abortController?.signal.aborted) {
            throw new Error('Pipeline aborted by user');
        }
    }

    // Main pipeline execution
    async run(config: PipelineConfig): Promise<PipelineResult> {
        this.config = config;
        this.storyboard = [];
        this.abortController = new AbortController();

        // Adjust rate limiter based on video provider
        const videoProvider = (localStorage.getItem('eduVid-videoProvider') as VideoProvider) || 'kling';
        const providerInfo = VIDEO_PROVIDER_INFO[videoProvider];

        // Veo needs longer delays due to strict rate limits
        if (videoProvider === 'veo') {
            this.rateLimiter.setMinDelay(35000); // 35 seconds between Veo calls
        } else {
            this.rateLimiter.setMinDelay(2000); // 2 seconds for other providers
        }

        try {
            // Stage 1: Generate Storyboard
            await this.runStoryboardStage();
            this.checkAbort();

            // Stage 2: Generate Images
            await this.runImagesStage();
            this.checkAbort();

            // Stage 3: Generate Videos
            await this.runVideosStage();
            this.checkAbort();

            // Stage 4: Generate Audio (if provider doesn't have built-in audio)
            if (!providerInfo?.hasAudio) {
                await this.runAudioStage();
                this.checkAbort();
            }

            // Complete
            this.reportProgress({
                stage: 'complete',
                stageProgress: 100,
                overallProgress: 100,
                message: '🎉 Lesson generation complete!',
                totalScenes: this.storyboard.length
            });

            return { success: true, storyboard: this.storyboard };

        } catch (error: any) {
            const errorMessage = error.message || 'Unknown error occurred';
            this.reportProgress({
                stage: 'error',
                stageProgress: 0,
                overallProgress: this.calculateOverallProgress('error', 0),
                message: `Error: ${errorMessage}`,
                error: errorMessage
            });

            return { success: false, storyboard: this.storyboard, error: errorMessage };
        }
    }

    // Stage 1: Generate Storyboard
    private async runStoryboardStage(): Promise<void> {
        if (!this.config) throw new Error('Pipeline not configured');

        this.reportProgress({
            stage: 'storyboard',
            stageProgress: 0,
            overallProgress: this.calculateOverallProgress('storyboard', 0),
            message: '📝 Generating storyboard with AI...'
        });

        const scenesData = await withRetry(
            () => generateStoryboard(
                this.config!.topic,
                this.config!.context,
                this.config!.objectives,
                this.config!.duration,
                this.config!.character,
                this.config!.sceneDuration
            ),
            {
                maxRetries: this.config.maxRetries || 3,
                initialDelayMs: 2000,
                maxDelayMs: 30000,
                onRetry: (attempt, error) => {
                    this.reportProgress({
                        stage: 'storyboard',
                        stageProgress: 0,
                        overallProgress: this.calculateOverallProgress('storyboard', 0),
                        message: `📝 Retry ${attempt}: ${error.message}`
                    });
                }
            }
        );

        // Transform to Scene objects
        this.storyboard = scenesData.map(sceneData => ({
            id: crypto.randomUUID(),
            script: sceneData.script,
            startDescription: sceneData.start_description,
            endDescription: sceneData.end_description,
            isGeneratingStartImage: false,
            isGeneratingEndImage: false,
            videoGenerationState: { isLoading: false, statusMessage: '', progress: 0 },
            videoObject: undefined,
            extensionCount: 0,
        }));

        this.reportProgress({
            stage: 'storyboard',
            stageProgress: 100,
            overallProgress: this.calculateOverallProgress('storyboard', 100),
            message: `📝 Storyboard created with ${this.storyboard.length} scenes`,
            totalScenes: this.storyboard.length
        });
    }

    // Stage 2: Generate Images
    private async runImagesStage(): Promise<void> {
        if (!this.config) throw new Error('Pipeline not configured');

        const totalScenes = this.storyboard.length;

        for (let i = 0; i < totalScenes; i++) {
            this.checkAbort();
            const scene = this.storyboard[i];
            const sceneNum = i + 1;

            this.reportProgress({
                stage: 'images',
                stageProgress: Math.round((i / totalScenes) * 100),
                overallProgress: this.calculateOverallProgress('images', (i / totalScenes) * 100),
                message: `🎨 Generating images for scene ${sceneNum}/${totalScenes}...`,
                currentScene: sceneNum,
                totalScenes
            });

            // Generate start image
            await this.rateLimiter.waitIfNeeded();
            const startImageB64 = await withRetry(
                () => generateImage(scene.startDescription, this.config!.style, this.config!.character),
                {
                    maxRetries: 3,
                    initialDelayMs: 2000,
                    maxDelayMs: 30000,
                    onRetry: (attempt, error) => {
                        this.reportProgress({
                            stage: 'images',
                            stageProgress: Math.round((i / totalScenes) * 100),
                            overallProgress: this.calculateOverallProgress('images', (i / totalScenes) * 100),
                            message: `🎨 Scene ${sceneNum}: Retrying start image (${attempt})...`,
                            currentScene: sceneNum,
                            totalScenes
                        });
                    }
                }
            );

            scene.startImageB64 = startImageB64;

            // Generate end image
            await this.rateLimiter.waitIfNeeded();
            const endImageB64 = await withRetry(
                () => generateImage(scene.endDescription, this.config!.style, this.config!.character),
                {
                    maxRetries: 3,
                    initialDelayMs: 2000,
                    maxDelayMs: 30000,
                    onRetry: (attempt, error) => {
                        this.reportProgress({
                            stage: 'images',
                            stageProgress: Math.round(((i + 0.5) / totalScenes) * 100),
                            overallProgress: this.calculateOverallProgress('images', ((i + 0.5) / totalScenes) * 100),
                            message: `🎨 Scene ${sceneNum}: Retrying end image (${attempt})...`,
                            currentScene: sceneNum,
                            totalScenes
                        });
                    }
                }
            );

            scene.endImageB64 = endImageB64;
        }

        this.reportProgress({
            stage: 'images',
            stageProgress: 100,
            overallProgress: this.calculateOverallProgress('images', 100),
            message: `🎨 All ${totalScenes * 2} images generated!`,
            totalScenes
        });
    }

    // Stage 3: Generate Videos
    private async runVideosStage(): Promise<void> {
        if (!this.config) throw new Error('Pipeline not configured');

        const totalScenes = this.storyboard.length;
        const resolution = (localStorage.getItem('eduVid-resolution') as '720p' | '1080p') || '720p';
        const aspectRatio = (localStorage.getItem('eduVid-aspectRatio') as '16:9' | '9:16') || '16:9';

        for (let i = 0; i < totalScenes; i++) {
            this.checkAbort();
            const scene = this.storyboard[i];
            const sceneNum = i + 1;

            this.reportProgress({
                stage: 'videos',
                stageProgress: Math.round((i / totalScenes) * 100),
                overallProgress: this.calculateOverallProgress('videos', (i / totalScenes) * 100),
                message: `🎬 Generating video for scene ${sceneNum}/${totalScenes}...`,
                currentScene: sceneNum,
                totalScenes
            });

            await this.rateLimiter.waitIfNeeded();

            const { url: videoDataUrl, videoObject } = await withRetry(
                () => generateVideo(
                    scene.startDescription,
                    scene.endDescription,
                    scene.startImageB64,
                    scene.endImageB64,
                    (msg, prog) => {
                        const sceneProgress = (i + prog / 100) / totalScenes * 100;
                        this.reportProgress({
                            stage: 'videos',
                            stageProgress: Math.round(sceneProgress),
                            overallProgress: this.calculateOverallProgress('videos', sceneProgress),
                            message: `🎬 Scene ${sceneNum}: ${msg}`,
                            currentScene: sceneNum,
                            totalScenes
                        });
                    },
                    this.config!.style,
                    this.config!.character,
                    scene.script,
                    this.config!.sceneDuration,
                    resolution,
                    aspectRatio
                ),
                {
                    maxRetries: 3,
                    initialDelayMs: 5000,
                    maxDelayMs: 60000,
                    onRetry: (attempt, error) => {
                        this.reportProgress({
                            stage: 'videos',
                            stageProgress: Math.round((i / totalScenes) * 100),
                            overallProgress: this.calculateOverallProgress('videos', (i / totalScenes) * 100),
                            message: `🎬 Scene ${sceneNum}: Retrying video (${attempt}) - ${error.message}`,
                            currentScene: sceneNum,
                            totalScenes
                        });
                    }
                }
            );

            scene.videoDataUrl = videoDataUrl;
            scene.videoObject = videoObject;
        }

        this.reportProgress({
            stage: 'videos',
            stageProgress: 100,
            overallProgress: this.calculateOverallProgress('videos', 100),
            message: `🎬 All ${totalScenes} videos generated!`,
            totalScenes
        });
    }

    // Stage 4: Generate Audio (for providers without built-in audio)
    private async runAudioStage(): Promise<void> {
        if (!this.config) throw new Error('Pipeline not configured');

        const totalScenes = this.storyboard.length;

        for (let i = 0; i < totalScenes; i++) {
            this.checkAbort();
            const scene = this.storyboard[i];
            const sceneNum = i + 1;

            this.reportProgress({
                stage: 'audio',
                stageProgress: Math.round((i / totalScenes) * 100),
                overallProgress: this.calculateOverallProgress('audio', (i / totalScenes) * 100),
                message: `🔊 Generating narration for scene ${sceneNum}/${totalScenes}...`,
                currentScene: sceneNum,
                totalScenes
            });

            await this.rateLimiter.waitIfNeeded();

            const audioDataUrl = await withRetry(
                () => generateSpeech(scene.script),
                {
                    maxRetries: 3,
                    initialDelayMs: 2000,
                    maxDelayMs: 30000,
                    onRetry: (attempt, error) => {
                        this.reportProgress({
                            stage: 'audio',
                            stageProgress: Math.round((i / totalScenes) * 100),
                            overallProgress: this.calculateOverallProgress('audio', (i / totalScenes) * 100),
                            message: `🔊 Scene ${sceneNum}: Retrying audio (${attempt})...`,
                            currentScene: sceneNum,
                            totalScenes
                        });
                    }
                }
            );

            scene.audioDataUrl = audioDataUrl;
        }

        this.reportProgress({
            stage: 'audio',
            stageProgress: 100,
            overallProgress: this.calculateOverallProgress('audio', 100),
            message: `🔊 All ${totalScenes} narrations generated!`,
            totalScenes
        });
    }

    // Get current storyboard (useful for partial results on error)
    getStoryboard(): Scene[] {
        return this.storyboard;
    }
}

// Singleton instance for easy access
export const lessonPipeline = new LessonPipeline();
