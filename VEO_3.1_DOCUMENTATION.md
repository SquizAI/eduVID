# Veo 3.1 Video Generation Documentation

## Overview

Veo 3.1 is Google's state-of-the-art model for generating high-fidelity, 8-second 720p or 1080p videos featuring stunning realism and natively generated audio. Access this model programmatically using the Gemini API.

## Model Versions

### Veo 3.1 Preview (`veo-3.1-generate-preview`)
- **Latest Update**: September 2025
- **Input**: Text, Image
- **Output**: Video with audio
- **Text Input Limit**: 1,024 tokens
- **Videos per Request**: 1

### Veo 3.1 Fast Preview (`veo-3.1-fast-generate-preview`)
- **Latest Update**: September 2025
- **Input**: Text, Image
- **Output**: Video with audio
- **Text Input Limit**: 1,024 tokens
- **Videos per Request**: 1
- **Use Case**: Optimized for speed and business use cases, ideal for backend services, A/B testing, social media content

### Veo 3 (`veo-3.0-generate-001`)
- **Latest Update**: July 2025
- **Status**: Stable

### Veo 3 Fast (`veo-3.0-fast-generate-001`)
- **Latest Update**: July 2025
- **Status**: Stable

### Veo 2 (`veo-2.0-generate-001`)
- **Latest Update**: April 2025
- **Output**: Silent video only (no audio)

## Key Capabilities

Veo 3.1 excels at a wide range of visual and cinematic styles:

1. **Video Extension**: Extend videos that were previously generated using Veo
2. **Frame-Specific Generation**: Generate a video by specifying the first and last frames
3. **Image-Based Direction**: Use up to three reference images to guide the content
4. **Native Audio**: Generate dialogue, sound effects, and ambient noise

## API Parameters and Specifications

| Parameter | Description | Veo 3.1 & 3.1 Fast | Veo 3 & 3 Fast | Veo 2 |
|-----------|-------------|-------------------|----------------|-------|
| `prompt` | Text description for the video. Supports audio cues. | string | string | string |
| `negativePrompt` | Text describing what not to include | string | string | string |
| `image` | Initial image to animate | Image object | Image object | Image object |
| `lastFrame` | Final image for interpolation (requires `image`) | Image object | Image object | Image object |
| `referenceImages` | Up to 3 images for style/content reference | VideoGenerationReferenceImage | n/a | n/a |
| `video` | Video to be used for extension | Video object | n/a | n/a |
| `aspectRatio` | Video aspect ratio | "16:9" (default), "9:16" | "16:9", "9:16" | "16:9", "9:16" |
| `resolution` | Video resolution | "720p" (default), "1080p" (8s only) | "720p", "1080p" (16:9 only) | Unsupported |
| `durationSeconds` | Length of generated video | "4", "6", "8" | "4", "6", "8" | "5", "6", "8" |
| `personGeneration` | Controls generation of people | Text-to-video & Extension: "allow_all" only; Image-to-video, Interpolation, Reference images: "allow_adult" only | Text-to-video: "allow_all"; Image-to-video: "allow_adult" | Text-to-video: "allow_all", "allow_adult", "dont_allow" |

**Important Notes**:
- When using extension or interpolation: Must use "8" for `durationSeconds`
- When using `referenceImages`: Must use "8" for `durationSeconds` and only supports 16:9
- 1080p resolution only supports 8-second duration

## Code Examples

### Text-to-Video Generation (with Dialogue)

```javascript
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});

const prompt = `A close up of two people staring at a cryptic drawing on a wall, torchlight flickering.
A man murmurs, 'This must be it. That's the secret code.' The woman looks at him and whispering excitedly, 'What did you find?'`;

let operation = await ai.models.generateVideos({
    model: "veo-3.1-generate-preview",
    prompt: prompt,
});

// Poll the operation status until the video is ready
while (!operation.done) {
    console.log("Waiting for video generation to complete...")
    await new Promise((resolve) => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({
        operation: operation,
    });
}

// Download the generated video
ai.files.download({
    file: operation.response.generatedVideos[0].video,
    downloadPath: "dialogue_example.mp4",
});
console.log(`Generated video saved to dialogue_example.mp4`);
```

### Image-to-Video Generation

```javascript
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});

const prompt = "Panning wide shot of a calico kitten sleeping in the sunshine";

// Step 1: Generate an image with Nano Banana
const imageResponse = await ai.models.generateContent({
  model: "gemini-2.5-flash-image",
  prompt: prompt,
});

// Step 2: Generate video with Veo 3.1 using the image
let operation = await ai.models.generateVideos({
  model: "veo-3.1-generate-preview",
  prompt: prompt,
  image: {
    imageBytes: imageResponse.generatedImages[0].image.imageBytes,
    mimeType: "image/png",
  },
});

// Poll the operation status until the video is ready
while (!operation.done) {
  console.log("Waiting for video generation to complete...")
  await new Promise((resolve) => setTimeout(resolve, 10000));
  operation = await ai.operations.getVideosOperation({
    operation: operation,
  });
}

// Download the video
ai.files.download({
    file: operation.response.generatedVideos[0].video,
    downloadPath: "veo3_with_image_input.mp4",
});
console.log(`Generated video saved to veo3_with_image_input.mp4`);
```

### Using Reference Images (Veo 3.1 Only)

Veo 3.1 accepts up to 3 reference images to guide your generated video's content. Provide images of a person, character, or product to preserve the subject's appearance.

```python
import time
from google import genai

client = genai.Client()

prompt = "The video opens with a medium, eye-level shot of a beautiful woman with dark hair and warm brown eyes. She wears a magnificent, high-fashion flamingo dress with layers of pink and fuchsia feathers, complemented by whimsical pink, heart-shaped sunglasses..."

dress_reference = types.VideoGenerationReferenceImage(
  image=dress_image,  # Generated separately
  reference_type="asset"
)

sunglasses_reference = types.VideoGenerationReferenceImage(
  image=glasses_image,
  reference_type="asset"
)

woman_reference = types.VideoGenerationReferenceImage(
  image=woman_image,
  reference_type="asset"
)

operation = client.models.generate_videos(
    model="veo-3.1-generate-preview",
    prompt=prompt,
    config=types.GenerateVideosConfig(
      reference_images=[dress_reference, glasses_reference, woman_reference],
    ),
)

# Poll until complete
while not operation.done:
    print("Waiting for video generation to complete...")
    time.sleep(10)
    operation = client.operations.get(operation)

# Download the video
video = operation.response.generated_videos[0]
client.files.download(file=video.video)
video.video.save("veo3.1_with_reference_images.mp4")
```

### Using First and Last Frames (Interpolation)

```python
import time
from google import genai

client = genai.Client()

prompt = "A cinematic, haunting video. A ghostly woman with long white hair and a flowing dress swings gently on a rope swing beneath a massive, gnarled tree in a foggy, moonlit clearing. The fog thickens and swirls around her, and she slowly fades away, vanishing completely. The empty swing is left swaying rhythmically on its own in the eerie silence."

operation = client.models.generate_videos(
    model="veo-3.1-generate-preview",
    prompt=prompt,
    image=first_image,  # Generated separately with Nano Banana
    config=types.GenerateVideosConfig(
      last_frame=last_image  # Generated separately with Nano Banana
    ),
)

# Poll until complete
while not operation.done:
    print("Waiting for video generation to complete...")
    time.sleep(10)
    operation = client.operations.get(operation)

# Download the video
video = operation.response.generated_videos[0]
client.files.download(file=video.video)
video.video.save("veo3.1_with_interpolation.mp4")
```

### Video Extension (Veo 3.1 Only)

Extend Veo-generated videos by 7 seconds, up to 20 times.

**Input Video Limitations**:
- Veo-generated videos only, up to 141 seconds long
- Aspect ratio: 9:16 or 16:9
- Resolution: 720p
- Video length: 141 seconds or less

**Note**: Voice cannot be effectively extended if it's not present in the last 1 second of video.

```python
import time
from google import genai

client = genai.Client()

prompt = "Track the butterfly into the garden as it lands on an orange origami flower. A fluffy white puppy runs up and gently pats the flower."

operation = client.models.generate_videos(
    model="veo-3.1-generate-preview",
    video=butterfly_video,  # Previously generated Veo video
    prompt=prompt,
    config=types.GenerateVideosConfig(
        number_of_videos=1,
        resolution="720p"
    ),
)

# Poll until complete
while not operation.done:
    print("Waiting for video generation to complete...")
    time.sleep(10)
    operation = client.operations.get(operation)

# Download the video
video = operation.response.generated_videos[0]
client.files.download(file=video.video)
video.video.save("veo3.1_extension.mp4")
```

### Setting Custom Parameters

```javascript
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});

let operation = await ai.models.generateVideos({
  model: "veo-3.1-generate-preview",
  prompt: "A cinematic shot of a majestic lion in the savannah.",
  config: {
    aspectRatio: "16:9",
    negativePrompt: "cartoon, drawing, low quality"
  },
});

// Poll the operation status until the video is ready
while (!operation.done) {
  console.log("Waiting for video generation to complete...")
  await new Promise((resolve) => setTimeout(resolve, 10000));
  operation = await ai.operations.getVideosOperation({
    operation: operation,
  });
}

// Download the generated video
ai.files.download({
    file: operation.response.generatedVideos[0].video,
    downloadPath: "parameters_example.mp4",
});
console.log(`Generated video saved to parameters_example.mp4`);
```

## Handling Asynchronous Operations

Video generation is computationally intensive. When you send a request, it starts a long-running job and immediately returns an operation object. You must poll until the video is ready (indicated by `done` status being true).

```javascript
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});

// Start the job
let operation = await ai.models.generateVideos({
  model: "veo-3.1-generate-preview",
  prompt: "A cinematic shot of a majestic lion in the savannah.",
});

// Alternatively, you can use operation.name to get the operation
// operation = types.GenerateVideosOperation(name=operation.name)

// Poll every 10 seconds
while (!operation.done) {
    await new Promise((resolve) => setTimeout(resolve, 10000));
    // Refresh the operation object to get the latest status
    operation = await ai.operations.getVideosOperation({ operation });
}

// Once done, the result is in operation.response
// ... process and download your video ...
```

## Prompt Writing Guide

### Prompt Writing Basics

Good prompts are descriptive and clear. Include these elements:

1. **Subject**: The object, person, animal, or scenery (e.g., cityscape, nature, vehicles, puppies)
2. **Action**: What the subject is doing (e.g., walking, running, turning their head)
3. **Style**: Creative direction (e.g., sci-fi, horror film, film noir, cartoon)
4. **Camera Positioning and Motion** [Optional]: (e.g., aerial view, eye-level, top-down shot, dolly shot)
5. **Composition** [Optional]: How the shot is framed (e.g., wide shot, close-up, single-shot)
6. **Focus and Lens Effects** [Optional]: (e.g., shallow focus, deep focus, soft focus, macro lens)
7. **Ambiance** [Optional]: Color and light (e.g., blue tones, night, warm tones)

### Prompting for Audio

With Veo 3, you can provide cues for sound effects, ambient noise, and dialogue:

- **Dialogue**: Use quotes for specific speech (e.g., "This must be the key," he murmured.)
- **Sound Effects (SFX)**: Explicitly describe sounds (e.g., tires screeching loudly, engine roaring)
- **Ambient Noise**: Describe the environment's soundscape (e.g., A faint, eerie hum resonates in the background)

**Example with Dialogue and Ambience**:
```
A wide shot of a misty Pacific Northwest forest. Two exhausted hikers, a man and a woman, push through ferns when the man stops abruptly, staring at a tree. Close-up: Fresh, deep claw marks are gouged into the tree's bark. Man: (Hand on his hunting knife) "That's no ordinary bear." Woman: (Voice tight with fear, scanning the woods) "Then what is it?" A rough bark, snapping twigs, footsteps on the damp earth. A lone bird chirps.
```

### Negative Prompts

Specify elements you don't want in the video.

❌ **Don't** use instructive language like "no" or "don't" (e.g., "No walls")
✅ **Do** describe what you don't want to see (e.g., "wall, frame")

### Prompt Examples

#### Simple vs. Detailed Prompts

**Simple**:
```
A cute creature with snow leopard-like fur is walking in winter forest, 3D cartoon style render.
```

**Detailed**:
```
Create a short 3D animated scene in a joyful cartoon style. A cute creature with snow leopard-like fur, large expressive eyes, and a friendly, rounded form happily prances through a whimsical winter forest. The scene should feature rounded, snow-covered trees, gentle falling snowflakes, and warm sunlight filtering through the branches. The creature's bouncy movements and wide smile should convey pure delight. Aim for an upbeat, heartwarming tone with bright, cheerful colors and playful animation.
```

#### Subject and Context
```
An architectural rendering of a white concrete apartment building with flowing organic shapes, seamlessly blending with lush greenery and futuristic elements
```

#### Action
```
A wide shot of a woman walking along the beach, looking content and relaxed towards the horizon at sunset.
```

#### Style
```
Film noir style, man and woman walk on the street, mystery, cinematic, black and white.
```

#### Camera Motion and Composition
```
A POV shot from a vintage car driving in the rain, Canada at night, cinematic.
```

```
Extreme close-up of an eye with city reflected in it.
```

#### Ambiance
```
A close-up of a girl holding adorable golden retriever puppy in the park, sunlight.
```

```
Cinematic close-up shot of a sad woman riding a bus in the rain, cool blue tones, sad mood.
```

### Tips for Better Prompts

- Use descriptive language: Use adjectives and adverbs to paint a clear picture
- Enhance facial details: Specify facial details as a focus, use the word "portrait" in the prompt
- Be specific about camera movements and angles
- Include lighting and color palette details
- For dialogue, use quotes and specify tone/emotion

## Limitations

1. **Request Latency**: Min: 11 seconds; Max: 6 minutes (during peak hours)
2. **Regional Limitations**: In EU, UK, CH, MENA locations:
   - Veo 3: `allow_adult` only for `personGeneration`
   - Veo 2: `dont_allow` and `allow_adult` (default is `dont_allow`)
3. **Video Retention**: Generated videos are stored on the server for **2 days**, after which they are removed. Download within 2 days!
4. **Watermarking**: Videos are watermarked using SynthID. Can be verified using the SynthID verification platform
5. **Safety**: Generated videos pass through safety filters and memorization checking processes
6. **Audio Error**: Veo 3.1 may sometimes block a video from generating due to safety filters or audio processing issues. You will not be charged if blocked.

## Model Feature Comparison

| Feature | Veo 3.1 & 3.1 Fast | Veo 3 & 3 Fast | Veo 2 |
|---------|-------------------|----------------|-------|
| **Audio** | ✔️ Natively generates audio | ✔️ Natively generates audio | ❌ Silent only |
| **Input Modalities** | Text-to-Video, Image-to-Video, Video-to-Video | Text-to-Video, Image-to-Video | Text-to-Video, Image-to-Video |
| **Resolution** | 720p & 1080p (8s only); 720p for extension | 720p & 1080p (16:9 only) | 720p |
| **Frame Rate** | 24fps | 24fps | 24fps |
| **Video Duration** | 8s, 6s, 4s (8s required for reference images) | 8s, 6s, 4s | 5-8s |
| **Videos per Request** | 1 | 1 | 1 or 2 |
| **Status** | Preview | Stable | Stable |

## Safety Filters

Veo applies safety filters across Gemini to help ensure that generated videos and uploaded photos don't contain offensive content. Prompts that violate terms and guidelines are blocked.

## Best Practices for This Project

1. **Use Image-to-Video with Generated Images**: Generate educational images first using Imagen, then animate them with Veo
2. **Leverage Audio Cues**: Include sound effects and ambient noise in prompts for educational engagement
3. **Use Consistent Characters**: For educational continuity, maintain character descriptions across scenes
4. **8-Second Scenes**: Align scripts to be 20-25 words for 8-second videos
5. **Proper Error Handling**: Always check `operation.error` and handle long-running operations
6. **Download Promptly**: Videos expire after 2 days - save locally immediately

## Example: Educational Science Video

```javascript
const prompt = `A vibrant educational animation in a cartoon style.
A friendly scientist character in a lab coat points excitedly at a large diagram of a plant cell.
Close-up of the diagram showing the nucleus glowing softly.
The scientist says cheerfully, "The nucleus is the brain of the cell!"
Gentle background music, chalk on board sound effects.`;

let operation = await ai.models.generateVideos({
  model: "veo-3.1-fast-generate-preview",
  prompt: prompt,
  config: {
    aspectRatio: "16:9",
    resolution: "720p",
    durationSeconds: "8"
  },
});

while (!operation.done) {
  await new Promise((resolve) => setTimeout(resolve, 10000));
  operation = await ai.operations.getVideosOperation({ operation });
}
```

## Resources

- [Veo Prompt Guide](https://ai.google.dev/gemini-api/docs/video)
- [Google AI Studio](https://aistudio.google.com/)
- [Pricing and Rate Limits](https://ai.google.dev/pricing)
