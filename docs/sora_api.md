# Video Provider Capabilities Comparison

## Sora 2 / Sora 2 Pro Capabilities

###  Currently Implemented
- **Text-to-video generation** - Create videos from text prompts
- **Model selection** - Choose between `sora-2` (fast) and `sora-2-pro` (high quality)
- **Async polling** - Poll job status with progress updates
- **Video download** - Download completed MP4 files
- **Size control** - 720p (1280x720) resolution
- **Duration control** - 8-second videos
- **Audio generation** - Synchronized audio included automatically

###   Missing Features (Available in Sora API)

#### 1. **Image Reference (input_reference)**
- **Status**: Partially attempted but disabled due to dimension mismatch
- **Capability**: Use an image as the first frame of the video
- **Requirements**: Image must match exact video resolution (1280x720)
- **Use Case**: Brand consistency, character preservation, specific environments
- **Implementation Gap**: Need to resize Imagen-generated images to exact dimensions before passing to Sora

#### 2. **Remix/Iteration**
- **Status**: Not implemented
- **Capability**: Take an existing video and make targeted adjustments
- **API**: `POST /videos/{video_id}/remix` with new prompt
- **Use Case**: Refine videos without regenerating from scratch (e.g., "Change the color palette to teal")
- **Benefits**: Preserves structure, continuity, composition while making targeted changes

#### 3. **Supporting Assets Download**
- **Status**: Not implemented
- **Capability**: Download thumbnail and spritesheet for each video
- **API**: `GET /videos/{video_id}/content?variant=thumbnail` or `variant=spritesheet`
- **Use Case**: Video previews, scrubbers, catalog displays
- **Formats**: Thumbnail (WebP), Spritesheet (JPG)

#### 4. **Video Library Management**
- **Status**: Not implemented
- **Capability**: List, enumerate, and delete videos from OpenAI storage
- **API**:
  - `GET /videos?limit=20&after=video_123&order=asc`
  - `DELETE /videos/{video_id}`
- **Use Case**: Managing storage, viewing history, cleanup

#### 5. **Webhook Notifications**
- **Status**: Not implemented
- **Capability**: Get notified when video completes/fails instead of polling
- **Events**: `video.completed`, `video.failed`
- **Benefits**: More efficient than polling, better UX

#### 6. **Multiple Resolution Options**
- **Status**: Hardcoded to 720p
- **Available**: Various sizes up to 1080p
- **Current**: Only using `1280x720`
- **Gap**: Could support higher quality options

#### 7. **Variable Duration**
- **Status**: Hardcoded to 8 seconds
- **Available**: Up to 20 seconds for Sora 2/Pro
- **Current**: Only using 8 seconds
- **Gap**: Not utilizing Sora's full 20-second capability

---

## Veo 3.1 Fast Capabilities

###  Currently Implemented
- **Text-to-video generation** - Create videos from text prompts
- **Image-guided generation** - Using start and end images for interpolation
- **Video extension** - Extend existing videos with new content
- **Async polling** - Poll operation status until completion
- **Audio generation** - Videos include synchronized audio
- **Video download** - Download completed MP4 files

###   Missing Features (Available in Veo 3.1 API)

#### 1. **Reference Image to Video**
- **Status**: Partially implemented (using images for interpolation)
- **Capability**: Guide generation with up to 3 reference images (character, object, style)
- **Use Case**: "Ingredients to video" - specify character appearance, objects, visual style
- **Current Gap**: Only using start/end images, not utilizing up to 3 reference images

#### 2. **First and Last Frame Generation**
- **Status**: Implemented (using startImageB64 and endImageB64)
- **Capability**: Generate video between two specific frames
- **Current**:  Already using this feature

#### 3. **Multiple Aspect Ratios**
- **Status**: Not implemented
- **Available**: 16:9 and 9:16
- **Current**: Only 16:9
- **Gap**: Could support vertical videos (9:16) for mobile/social media

#### 4. **Multiple Resolutions**
- **Status**: Not implemented
- **Available**: 720p and 1080p
- **Current**: Using default (likely 720p)
- **Gap**: Could support higher quality 1080p

#### 5. **Multiple Framerates**
- **Status**: Not implemented
- **Available**: 24 FPS
- **Current**: Using default
- **Note**: Veo 3.1 only supports 24 FPS currently

#### 6. **Variable Duration**
- **Status**: Not implemented
- **Available**: 4, 6, or 8 seconds
- **Current**: Likely using 8 seconds
- **Gap**: Could support shorter durations for faster generation

#### 7. **Prompt Rewriting**
- **Status**: Unknown (may be enabled by default)
- **Capability**: Automatic prompt enhancement by the model
- **Control**: Can be turned off if needed
- **Current**: Not explicitly controlled

---

## Feature Matrix

| Feature | Sora 2/Pro | Veo 3.1 | Currently Implemented |
|---------|------------|---------|----------------------|
| **Text-to-Video** |  |  |  All providers |
| **Image Reference** |  (single) |  (up to 3) | L Disabled in Sora, Partial in Veo |
| **Video Extension** | L |  |  Veo only |
| **Remix/Iteration** |  | L | L |
| **Max Duration** | 20s | 8s | 8s (both) |
| **Resolutions** | Various | 720p, 1080p | 720p only |
| **Aspect Ratios** | Various | 16:9, 9:16 | 16:9 only |
| **Audio** |  Auto |  Auto |  Both |
| **Thumbnails** |  | L | L |
| **Webhooks** |  | L | L |
| **Library Management** |  | L | L |
| **Daily Quota** | None | 10 videos | N/A |

---

## Priority Recommendations

### High Priority (Quick Wins)
1. **Enable longer Sora videos** - Change from 8s to up to 20s (just parameter change)
2. **Add resolution options** - Let users choose 720p vs 1080p in UI
3. **Fix image reference for Sora** - Resize Imagen outputs to exact Sora dimensions
4. **Add aspect ratio selector** - Support 16:9 and 9:16 for Veo

### Medium Priority (Valuable Features)
5. **Implement Sora Remix** - Allow iterative refinement of videos
6. **Add thumbnail downloads** - Better UX for video previews
7. **Implement Veo reference images** - Use up to 3 images for better control
8. **Add video library management** - List and delete old Sora videos

### Low Priority (Nice to Have)
9. **Webhook support** - More efficient than polling (requires backend)
10. **Variable Veo durations** - Support 4s, 6s options
11. **Prompt rewriting control** - Toggle for Veo

---

## Implementation Notes

### Image Dimension Issue (Sora)
```typescript
// Current problem:
// Imagen generates images at 16:9 but not exactly 1280x720
// Sora rejects images that don't match exact dimensions

// Solution needed:
// 1. Generate image with Imagen
// 2. Resize to exact dimensions (1280x720) using canvas
// 3. Convert to base64
// 4. Pass to Sora with input_reference
```

### Sora Duration Extension
```typescript
// Current: hardcoded 8 seconds
seconds: '8'

// Should support:
seconds: '8' | '10' | '15' | '20'  // up to 20s for Sora 2/Pro
```

### Veo Aspect Ratio Support
```typescript
// Current: only 16:9
// Should add parameter for aspect ratio selection
aspectRatio: '16:9' | '9:16'
```

---

## API Limits

### Sora (OpenAI)
- No daily limit (pay per use)
- Cost: ~$0.05/second (Sora 2), ~$0.15/second (Sora 2 Pro)
- Max 20 seconds per video
- Downloads valid for 1 hour

### Veo 3.1 (Google)
- 10 videos per day (Tier 1 paid)
- 10 API requests per minute per project
- Max 4 videos per request
- Cost: ~$0.0125/second
- Max 8 seconds per video
