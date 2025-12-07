# LVNG /studio - Educational Video Creator

## Project Overview
Educational video creator application for 7th-grade science content. Uses AI to generate storyboards, images, speech, and video clips.

## AI Models (December 2025)

### Text Generation / Chat
| Provider | Model | Description |
|----------|-------|-------------|
| Google | `gemini-3-pro-preview` | Latest Gemini 3 Pro (recommended) |
| Google | `gemini-2.5-flash` | Fast text generation |
| OpenAI | `gpt-5.1` | Latest OpenAI model |
| OpenAI | `gpt-5` | OpenAI GPT-5 |

### Image Generation
| Provider | Model | Alias | Description |
|----------|-------|-------|-------------|
| Google | `gemini-2.5-flash-preview-image-generation` | Nano Banana | Fast native image gen with generateContent API |
| Google | `gemini-3-pro-preview-image-generation` | Nano Banana Pro | Highest quality native image gen |
| Google | `imagen-4.0-generate-001` | Imagen 4 | Specialized image model with generateImages API |
| OpenAI | `gpt-image-1` | GPT Image 1 | OpenAI's latest image model (NOT DALL-E) |

### Video Generation
| Provider | Model | Description |
|----------|-------|-------------|
| Google | `veo-3.1-generate-preview` | Veo 3.1 - highest quality, 8s videos with audio |
| Google | `veo-3.1-fast-generate-preview` | Veo 3.1 Fast - optimized for speed |
| Google | `veo-3.0-generate-001` | Veo 3 - stable version |
| FAL | `kling-video/v2.1/standard/image-to-video` | Kling 2.1 via FAL |
| FAL | `hailuo/minimax-video-01-live` | Hailuo/Minimax via FAL |
| FAL | `luma/ray2/image-to-video` | Luma Ray2 via FAL |

### Text-to-Speech
| Provider | Model | Description |
|----------|-------|-------------|
| Google | `gemini-2.5-flash-preview-tts` | Gemini TTS with voice config |

## Service Architecture

### Image Providers (`services/imageProviders.ts`)
- `gemini` - GeminiImageProvider (Nano Banana 2.5 Flash)
- `gemini3` - Gemini3ImageProvider (Nano Banana Pro 3 Pro)
- `imagen` - ImagenProvider (Imagen 4.0)
- `gpt-image` - GPTImageProvider (OpenAI GPT Image 1)

### Video Providers (`services/videoProviders.ts`)
- `veo` - VeoProvider (Google Veo 3.1)
- `kling` - KlingProvider (FAL Kling 2.1)
- `hailuo` - HailuoProvider (FAL Hailuo/Minimax)
- `luma` - LumaProvider (FAL Luma Ray2)
- `minimax` - MinimaxProvider (FAL Minimax)
- `ltx-video` - LTXVideoProvider (FAL LTX)
- `sora` - SoraProvider (OpenAI Sora)
- `sora-2-pro` - SoraProProvider (OpenAI Sora 2 Pro)

## API Implementation Notes

### Gemini Native Image Generation (Nano Banana)
Uses `generateContent` with `responseModalities`:
```typescript
const response = await ai.models.generateContent({
  model: 'gemini-2.5-flash-preview-image-generation',
  contents: [{ parts: [{ text: prompt }] }],
  config: {
    responseModalities: [Modality.TEXT, Modality.IMAGE],
  },
});
// Parse response.candidates[0].content.parts for inlineData
```

### Imagen 4.0
Uses dedicated `generateImages` API:
```typescript
const response = await ai.models.generateImages({
  model: 'imagen-4.0-generate-001',
  prompt: prompt,
  config: {
    numberOfImages: 1,
    outputMimeType: 'image/png',
    aspectRatio: '16:9',
  },
});
```

### Veo 3.1 Video Generation
Uses `generateVideos` API with async polling:
```typescript
let operation = await ai.models.generateVideos({
  model: 'veo-3.1-generate-preview',
  prompt: prompt,
  config: { aspectRatio: '16:9', resolution: '720p' },
});

// Poll until done
while (!operation.done) {
  await sleep(5000);
  operation = await ai.operations.getVideosOperation({ operation });
}

// Download video
await ai.files.download({ file: operation.response.generatedVideos[0].video });
```

### OpenAI GPT Image 1
Uses standard OpenAI images API:
```typescript
const response = await openai.images.generate({
  model: 'gpt-image-1',
  prompt: prompt,
  size: '1536x1024', // or '1024x1536' for portrait
  quality: 'auto',
  response_format: 'b64_json',
});
```

## Environment Variables
```bash
# Required
VITE_AI_PROVIDER=gemini              # or 'openai'
VITE_GEMINI_API_KEY=your-key
VITE_OPENAI_API_KEY=your-key

# Optional overrides
VITE_GEMINI_MODEL=gemini-3-pro-preview
VITE_OPENAI_MODEL=gpt-5.1
VITE_IMAGE_PROVIDER=gemini           # gemini | gemini3 | imagen | gpt-image
VITE_VIDEO_PROVIDER=kling            # veo | kling | hailuo | luma | sora
VITE_FAL_API_KEY=your-fal-key
```

## Key Files
- `services/geminiService.ts` - Main service with factory pattern
- `services/geminiImageProvider.ts` - Nano Banana / Nano Banana Pro
- `services/imagenProvider.ts` - Imagen 4.0
- `services/openAIImageProviders.ts` - GPT Image 1
- `services/veoProvider.ts` - Veo 3.1 video generation
- `services/falProviders.ts` - FAL.ai video providers
- `services/imageProviders.ts` - Image provider interfaces
- `services/videoProviders.ts` - Video provider interfaces

## BYOK (Bring Your Own Key) Support
Users can store their own API keys in localStorage:
- `eduVid-googleApiKey` - Google/Gemini API key
- `eduVid-openaiApiKey` - OpenAI API key
- `eduVid-imageProvider` - Selected image provider
- `eduVid-videoProvider` - Selected video provider
