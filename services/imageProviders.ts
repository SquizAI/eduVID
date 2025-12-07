// Image Provider Abstraction
export type ImageProvider = 'imagen' | 'gpt-image' | 'gemini' | 'gemini3';

export interface ImageGenerationParams {
    sceneDescription: string;
    style: string;
    characterDescription: string;
    aspectRatio?: '16:9' | '9:16';
}

export interface IImageProvider {
    generateImage(params: ImageGenerationParams): Promise<string>;
}

export const IMAGE_PROVIDER_INFO = {
    // Gemini Native Image Generation (Recommended - fastest)
    gemini: {
        name: 'Gemini 2.5 Flash Image (Nano Banana)',
        description: 'Fast native image generation using Gemini 2.5 Flash',
        models: ['gemini-2.5-flash-preview-image-generation'],
        requiresGoogleKey: true,
        requiresOpenAIKey: false,
    },
    gemini3: {
        name: 'Gemini 3 Pro Image (Nano Banana Pro)',
        description: 'Highest quality native image generation using Gemini 3 Pro',
        models: ['gemini-3-pro-preview-image-generation'],
        requiresGoogleKey: true,
        requiresOpenAIKey: false,
    },
    // Google Imagen (specialized image model)
    imagen: {
        name: 'Google Imagen 4.0',
        description: 'High-quality educational illustrations from Google Imagen',
        models: ['imagen-4.0-generate-001'],
        requiresGoogleKey: true,
        requiresOpenAIKey: false,
    },
    // OpenAI GPT Image
    'gpt-image': {
        name: 'OpenAI GPT Image 1',
        description: 'Latest multimodal image generation from OpenAI',
        models: ['gpt-image-1'],
        requiresGoogleKey: false,
        requiresOpenAIKey: true,
    }
} as const;
