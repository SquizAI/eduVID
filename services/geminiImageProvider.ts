// Gemini Native Image Generation Provider (Nano Banana / Nano Banana Pro)
// Uses generateContent with responseModalities for native image generation
import { GoogleGenAI, Modality } from "@google/genai";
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

// Gemini 2.5 Flash Image Provider (Nano Banana)
export class GeminiImageProvider implements IImageProvider {
    private modelName: string;

    constructor(modelName: string = 'gemini-2.5-flash-preview-image-generation') {
        this.modelName = modelName;
    }

    async generateImage(params: ImageGenerationParams): Promise<string> {
        const { sceneDescription, style, characterDescription, aspectRatio = '16:9' } = params;
        const ai = await getAiClient();

        const characterPrompt = characterDescription ? `Character: ${characterDescription}. ` : '';

        const prompt = `A vibrant and clear educational illustration for a 7th-grade science class, in a ${style} style. The illustration should be visually appealing and simple to understand. ${characterPrompt}Scene: "${sceneDescription}"`;

        try {
            const response = await ai.models.generateContent({
                model: this.modelName,
                contents: [{ parts: [{ text: prompt }] }],
                config: {
                    responseModalities: [Modality.TEXT, Modality.IMAGE],
                },
            });

            // Parse the response for image data
            const parts = response.candidates?.[0]?.content?.parts;
            if (parts) {
                for (const part of parts) {
                    if (part.inlineData?.data) {
                        // Return base64 image data
                        return part.inlineData.data;
                    }
                }
            }

            throw new Error('No image data found in Gemini response');
        } catch (error: any) {
            console.error('Gemini image generation error:', error);
            if (error.message?.includes('quota')) {
                throw new Error('Google API quota exceeded. Please check your account limits.');
            } else if (error.message?.includes('rate limit')) {
                throw new Error('Rate limit exceeded. Please wait a moment and try again.');
            }
            throw error;
        }
    }
}

// Gemini 3 Pro Image Provider (Nano Banana Pro) - Latest and most capable
export class Gemini3ImageProvider extends GeminiImageProvider {
    constructor() {
        // Use Gemini 3 Pro Image model (Nano Banana Pro)
        super('gemini-3-pro-preview-image-generation');
    }
}
