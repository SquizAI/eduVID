// Google Imagen 4.0 Image Provider
import { GoogleGenAI } from "@google/genai";
import type { IImageProvider, ImageGenerationParams } from './imageProviders';

async function getAiClient() {
    // Check for BYOK (bring-your-own-key) first
    const byokKey = typeof window !== 'undefined' ? localStorage.getItem('eduVid-googleApiKey') : null;
    const apiKey = byokKey || process.env.API_KEY;

    if (!apiKey) {
        throw new Error("Google API key not configured. Please add your API key in Settings.");
    }

    return new GoogleGenAI({ apiKey });
}

export class ImagenProvider implements IImageProvider {
    async generateImage(params: ImageGenerationParams): Promise<string> {
        const { sceneDescription, style, characterDescription, aspectRatio = '16:9' } = params;
        const ai = await getAiClient();

        const characterPrompt = characterDescription ? `Character: ${characterDescription}. ` : '';

        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: `A vibrant and clear educational illustration for a 7th-grade science class, in a ${style} style. The illustration should be visually appealing and simple to understand. ${characterPrompt}Scene: "${sceneDescription}"`,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/png',
                aspectRatio: aspectRatio,
            },
        });

        const image = response.generatedImages?.[0]?.image?.imageBytes;
        if (image) {
            return image;
        }

        throw new Error('No image data found in response');
    }
}
