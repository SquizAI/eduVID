import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { VideoProvider, IVideoProvider } from './videoProviders';
import type { ImageProvider, IImageProvider } from './imageProviders';
import { VeoProvider } from './veoProvider';
import { SoraProvider } from './soraProvider';
import { SoraProProvider } from './soraProProvider';
import { ImagenProvider } from './imagenProvider';
import { GPTImageProvider } from './openAIImageProviders';
import { GeminiImageProvider, Gemini3ImageProvider } from './geminiImageProvider';
import { KlingProvider, HailuoProvider, MinimaxProvider, LumaProvider, LTXVideoProvider } from './falProviders';

async function getAiClient() {
    // A new instance is created for each call to ensure the most up-to-date API key is used,
    // especially important for Veo which relies on user-selected keys.
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set");
    }
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
}

// Factory function to get the appropriate video provider
function getVideoProvider(): IVideoProvider {
    // Check localStorage first, then fall back to env variable, then default to kling
    let provider: VideoProvider = 'kling';

    if (typeof window !== 'undefined' && localStorage.getItem('eduVid-videoProvider')) {
        provider = localStorage.getItem('eduVid-videoProvider') as VideoProvider;
    } else if (process.env.VIDEO_PROVIDER) {
        provider = process.env.VIDEO_PROVIDER as VideoProvider;
    }

    console.log(`Using video provider: ${provider}`);

    switch (provider) {
        // Fal.ai providers (recommended)
        case 'kling':
            return new KlingProvider();
        case 'hailuo':
            return new HailuoProvider();
        case 'minimax':
            return new MinimaxProvider();
        case 'luma':
            return new LumaProvider();
        case 'ltx-video':
            return new LTXVideoProvider();
        // Direct API providers
        case 'sora':
            return new SoraProvider();
        case 'sora-2-pro':
            return new SoraProProvider();
        case 'veo':
            return new VeoProvider();
        default:
            console.warn(`Unknown provider "${provider}", falling back to Kling`);
            return new KlingProvider();
    }
}

// Factory function to get the appropriate image provider
function getImageProvider(): IImageProvider {
    // Check localStorage first, then fall back to env variable, then default to gemini (fastest)
    let provider: ImageProvider = 'gemini';

    if (typeof window !== 'undefined' && localStorage.getItem('eduVid-imageProvider')) {
        provider = localStorage.getItem('eduVid-imageProvider') as ImageProvider;
    } else if (process.env.IMAGE_PROVIDER) {
        provider = process.env.IMAGE_PROVIDER as ImageProvider;
    }

    console.log(`Using image provider: ${provider}`);

    switch (provider) {
        // Gemini Native Image Generation (Recommended)
        case 'gemini':
            return new GeminiImageProvider(); // Nano Banana (2.5 Flash)
        case 'gemini3':
            return new Gemini3ImageProvider(); // Nano Banana Pro (3 Pro)
        // Google Imagen
        case 'imagen':
            return new ImagenProvider();
        // OpenAI GPT Image
        case 'gpt-image':
            return new GPTImageProvider();
        default:
            console.warn(`Unknown image provider "${provider}", falling back to Gemini`);
            return new GeminiImageProvider();
    }
}

const blobToDataUrl = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
};

// Helper to convert raw PCM base64 to a WAV Data URL for browser playback
const pcmToWavDataUrl = (base64Pcm: string): Promise<string> => {
    return new Promise((resolve) => {
        const pcmDataString = atob(base64Pcm);
        const sampleRate = 24000; // As per TTS model spec
        const numChannels = 1;
        const bitsPerSample = 16;

        const header = new ArrayBuffer(44);
        const view = new DataView(header);

        const dataSize = pcmDataString.length;
        const fileSize = dataSize + 36;

        // RIFF chunk descriptor
        view.setUint32(0, 0x52494646, false); // "RIFF"
        view.setUint32(4, fileSize, true);
        view.setUint32(8, 0x57415645, false); // "WAVE"

        // "fmt " sub-chunk
        view.setUint32(12, 0x666d7420, false); // "fmt "
        view.setUint32(16, 16, true); // Sub-chunk size
        view.setUint16(20, 1, true); // Audio format (1 for PCM)
        view.setUint16(22, numChannels, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * numChannels * (bitsPerSample / 8), true); // Byte rate
        view.setUint16(32, numChannels * (bitsPerSample / 8), true); // Block align
        view.setUint16(34, bitsPerSample, true);

        // "data" sub-chunk
        view.setUint32(36, 0x64617461, false); // "data"
        view.setUint32(40, dataSize, true);
        
        const wavBytes = new Uint8Array(44 + dataSize);
        wavBytes.set(new Uint8Array(header), 0);
        for (let i = 0; i < dataSize; i++) {
            wavBytes[i + 44] = pcmDataString.charCodeAt(i);
        }

        const wavBlob = new Blob([wavBytes], { type: 'audio/wav' });
        
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(wavBlob);
    });
};


export const generateStoryboard = async (topic: string, context: string, objectives: string[], duration: string, character: string, sceneDuration: number = 20): Promise<{start_description: string, end_description: string, script: string}[]> => {
    const ai = await getAiClient();

    const objectivesText = objectives.length > 0
      ? `This video must focus on teaching ONE specific learning objective: "${objectives[0]}"\n\nThe storyboard should contain enough scenes to thoroughly explain this single concept within the total duration of ${duration}. Every scene should build toward mastering this one objective.`
      : 'Break the lesson down into a series of short, visually distinct scenes.';

    const characterText = character 
        ? `A consistent character must be present in every scene. The character is described as: "${character}". When describing the scenes, make sure to include this character.`
        : '';
    
    // Calculate appropriate word count based on scene duration (approximately 2.5-3 words per second)
    const minWords = Math.floor(sceneDuration * 2.5);
    const maxWords = Math.ceil(sceneDuration * 3);

    const prompt = `Create a storyboard for a comprehensive educational video for a 7th grader on the topic: "${topic}".
    The total video length should be approximately ${duration}. Each scene will be a ${sceneDuration}-second video clip, so calculate the number of scenes accordingly.
    ${objectivesText}
    ${characterText}
    Additional context from the user: "${context || 'None'}".

    For each scene, provide three pieces of information:
    1. A 'start_description' for the beginning of the ${sceneDuration}-second clip. This describes the first frame.
    2. An 'end_description' for the end of the clip. This describes the last frame and should show a clear transition or action from the start.
    3. A 'script' for the voice-over narration. The script must be engaging for a 7th grader. **CRITICAL RULE: The script MUST be between ${minWords} and ${maxWords} words. This is a hard, non-negotiable limit.** A script outside this range is unusable because it cannot be spoken clearly in a ${sceneDuration}-second video. Do not exceed ${maxWords} words.

    Return the output as a JSON array of objects. Each object must have a "start_description", "end_description", and "script" key.
    Example: [{"start_description": "Close-up of a plant cell with labels pointing to the nucleus.", "end_description": "The same plant cell, but now the chloroplasts are glowing green.", "script": "The nucleus acts as the cell's brain, controlling all cellular activities. Notice the chloroplasts glowing green? They're the powerhouses capturing sunlight and converting it into energy through photosynthesis, which keeps the plant alive and growing."}]`;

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
                        start_description: {
                            type: Type.STRING,
                            description: 'The visual description for the start of the scene.'
                        },
                        end_description: {
                            type: Type.STRING,
                            description: 'The visual description for the end of the scene.'
                        },
                        script: {
                            type: Type.STRING,
                            description: 'The voice-over narration for the scene.'
                        }
                    },
                    required: ['start_description', 'end_description', 'script']
                }
            }
        }
    });
    
    try {
        const jsonResponse = JSON.parse(response.text);
        if (Array.isArray(jsonResponse) && jsonResponse.every(item => typeof item.start_description === 'string' && typeof item.end_description === 'string' && typeof item.script === 'string')) {
            return jsonResponse;
        } else {
             throw new Error('Invalid storyboard format received from API.');
        }
    } catch (e) {
        console.error("Failed to parse storyboard JSON:", response.text, e);
        throw new Error('Failed to generate a valid storyboard. The AI response was not in the expected format.');
    }
};

export const generateImage = async (sceneDescription: string, style: string, characterDescription: string, aspectRatio: '16:9' | '9:16' = '16:9'): Promise<string> => {
    const provider = getImageProvider();

    return provider.generateImage({
        sceneDescription,
        style,
        characterDescription,
        aspectRatio
    });
};

export const generateSpeech = async (script: string): Promise<string> => {
    const ai = await getAiClient();
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Say with a friendly and clear voice for a 7th grader: ${script}` }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
            },
        },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
        throw new Error('Speech generation failed, no audio data received.');
    }
    
    return pcmToWavDataUrl(base64Audio);
};


export const generateVideo = async (
    startDescription: string,
    endDescription: string,
    startImageB64: string | undefined,
    endImageB64: string | undefined,
    onProgress: (message: string, progress: number) => void,
    style: string,
    characterDescription: string,
    script?: string,
    duration?: number,
    resolution?: '720p' | '1080p',
    aspectRatio?: '16:9' | '9:16'
): Promise<{ url: string; videoObject: any; }> => {
    const provider = getVideoProvider();

    return provider.generateVideo({
        startDescription,
        endDescription,
        startImageB64,
        endImageB64,
        style,
        characterDescription,
        script,
        duration,
        resolution,
        aspectRatio
    }, onProgress);
};

export const extendVideo = async (
    prompt: string,
    previousVideo: any,
    onProgress: (message: string, progress: number) => void,
): Promise<{ url: string; videoObject: any; }> => {
    const provider = getVideoProvider();

    if (!provider.supportsExtension()) {
        throw new Error(`The selected video provider (${process.env.VIDEO_PROVIDER}) does not support video extension.`);
    }

    if (!provider.extendVideo) {
        throw new Error('Extension function not implemented for this provider');
    }

    return provider.extendVideo(previousVideo, prompt, onProgress);
};