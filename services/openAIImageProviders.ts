// OpenAI GPT Image 1 Provider
import OpenAI from 'openai';
import type { IImageProvider, ImageGenerationParams } from './imageProviders';

export class GPTImageProvider implements IImageProvider {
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
            dangerouslyAllowBrowser: true
        });
    }

    async generateImage(params: ImageGenerationParams): Promise<string> {
        const { sceneDescription, style, characterDescription, aspectRatio = '16:9' } = params;

        const characterPrompt = characterDescription ? `Character: ${characterDescription}. ` : '';
        const size = aspectRatio === '16:9' ? '1536x1024' : '1024x1536';

        const prompt = `A vibrant and clear educational illustration for a 7th-grade science class, in a ${style} style. The illustration should be visually appealing and simple to understand. ${characterPrompt}Scene: "${sceneDescription}"`;

        try {
            const response = await this.openai.images.generate({
                model: 'gpt-image-1',
                prompt: prompt,
                size: size as '1536x1024' | '1024x1536',
                quality: 'auto',
                response_format: 'b64_json',
            });

            const imageBase64 = response.data[0]?.b64_json;
            if (imageBase64) {
                return imageBase64;
            }

            throw new Error('No image data found in GPT Image response');
        } catch (error: any) {
            console.error('GPT Image generation error:', error);
            if (error.message?.includes('quota')) {
                throw new Error('OpenAI API quota exceeded. Please check your account limits.');
            } else if (error.message?.includes('rate limit')) {
                throw new Error('Rate limit exceeded. Please wait a moment and try again.');
            }
            throw error;
        }
    }
}
