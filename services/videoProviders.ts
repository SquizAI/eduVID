// Video Provider Abstraction Layer
// This allows switching between different video generation APIs (Veo, Sora, Kling, Hailuo, etc.)

export type VideoProvider = 'veo' | 'sora' | 'sora-2-pro' | 'kling' | 'hailuo' | 'minimax' | 'luma' | 'ltx-video';

export interface VideoGenerationParams {
    startDescription: string;
    endDescription: string;
    startImageB64?: string;
    endImageB64?: string;
    style: string;
    characterDescription: string;
    script?: string; // Narration script (used by providers with built-in audio like Sora)
    duration?: number; // Duration in seconds (provider-specific limits apply)
    resolution?: '720p' | '1080p'; // Video resolution
    aspectRatio?: '16:9' | '9:16'; // Video aspect ratio
}

export interface VideoGenerationResult {
    url: string;
    videoObject: any; // For providers that support extension (like Veo) - undefined for others
}

export interface ProgressCallback {
    (message: string, progress: number): void;
}

export interface IVideoProvider {
    generateVideo(
        params: VideoGenerationParams,
        onProgress: ProgressCallback
    ): Promise<VideoGenerationResult>;

    supportsExtension(): boolean;

    extendVideo?(
        videoObject: any,
        prompt: string,
        onProgress: ProgressCallback
    ): Promise<VideoGenerationResult>;
}

export const VIDEO_PROVIDER_INFO = {
    // === FAL.AI PROVIDERS (Recommended) ===
    kling: {
        name: 'Kling 2.1 Master',
        description: '⭐ Best quality - up to 10s videos with realistic physics & motion (via Fal.ai)',
        maxDuration: 10,
        supportedDurations: [5, 10],
        supportedResolutions: ['720p', '1080p'] as const,
        supportedAspectRatios: ['16:9', '9:16'] as const,
        hasAudio: false,
        supportsExtension: false,
        costPerSecond: 0.10,
        quotaLimit: 'Pay per use via Fal.ai',
        provider: 'fal'
    },
    hailuo: {
        name: 'Hailuo 02 (MiniMax)',
        description: '⭐ Excellent character consistency - up to 10s ultra-clear 1080p videos (via Fal.ai)',
        maxDuration: 10,
        supportedDurations: [6, 10],
        supportedResolutions: ['720p', '1080p'] as const,
        supportedAspectRatios: ['16:9', '9:16'] as const,
        hasAudio: false,
        supportsExtension: false,
        costPerSecond: 0.08,
        quotaLimit: 'Pay per use via Fal.ai',
        provider: 'fal'
    },
    minimax: {
        name: 'MiniMax Video',
        description: 'Fast video generation with built-in prompt enhancement (via Fal.ai)',
        maxDuration: 6,
        supportedDurations: [4, 6],
        supportedResolutions: ['720p', '1080p'] as const,
        supportedAspectRatios: ['16:9', '9:16'] as const,
        hasAudio: false,
        supportsExtension: false,
        costPerSecond: 0.06,
        quotaLimit: 'Pay per use via Fal.ai',
        provider: 'fal'
    },
    luma: {
        name: 'Luma Dream Machine',
        description: 'Creative & artistic videos with keyframe support (via Fal.ai)',
        maxDuration: 5,
        supportedDurations: [5],
        supportedResolutions: ['720p'] as const,
        supportedAspectRatios: ['16:9', '9:16'] as const,
        hasAudio: false,
        supportsExtension: false,
        costPerSecond: 0.07,
        quotaLimit: 'Pay per use via Fal.ai',
        provider: 'fal'
    },
    'ltx-video': {
        name: 'LTX Video',
        description: 'Fast open-source video generation (via Fal.ai)',
        maxDuration: 5,
        supportedDurations: [5],
        supportedResolutions: ['720p'] as const,
        supportedAspectRatios: ['16:9'] as const,
        hasAudio: false,
        supportsExtension: false,
        costPerSecond: 0.03,
        quotaLimit: 'Pay per use via Fal.ai',
        provider: 'fal'
    },
    // === DIRECT API PROVIDERS ===
    veo: {
        name: 'Google Veo 3.1 Fast',
        description: 'Fast 8-second videos with audio (⚠️ Limited to 10 videos/day)',
        maxDuration: 8,
        supportedDurations: [4, 6, 8],
        supportedResolutions: ['720p', '1080p'] as const,
        supportedAspectRatios: ['16:9', '9:16'] as const,
        hasAudio: true,
        supportsExtension: true,
        costPerSecond: 0.0125,
        quotaLimit: '10 videos/day (Tier 1)',
        provider: 'google'
    },
    sora: {
        name: 'OpenAI Sora 2',
        description: 'Fast high-quality videos up to 12 seconds with synchronized audio (✅ No daily limits)',
        maxDuration: 12,
        supportedDurations: [4, 8, 12],
        supportedResolutions: ['720p', '1080p'] as const,
        supportedAspectRatios: ['16:9'] as const,
        hasAudio: true,
        supportsExtension: false,
        costPerSecond: 0.05,
        quotaLimit: 'No daily limit (pay per use)',
        provider: 'openai'
    },
    'sora-2-pro': {
        name: 'OpenAI Sora 2 Pro',
        description: 'Premium quality videos up to 12 seconds with synchronized audio (✅ No daily limits, slower generation)',
        maxDuration: 12,
        supportedDurations: [4, 8, 12],
        supportedResolutions: ['720p', '1080p'] as const,
        supportedAspectRatios: ['16:9'] as const,
        hasAudio: true,
        supportsExtension: false,
        costPerSecond: 0.15, // Pro model is more expensive
        quotaLimit: 'No daily limit (pay per use)',
        provider: 'openai'
    }
} as const;
