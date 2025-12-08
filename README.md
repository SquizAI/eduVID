# 🎓 eduVID - LVNG /studio

AI-powered educational video creator for Florida Standards curriculum. Generate engaging video lessons with AI-driven storyboards, images, voiceovers, and video clips.

## ✨ Features

- 📚 **Florida Standards Integration** - Pre-loaded curriculum for 7th, 9th, and 11th grade (Science, Math, ELA, Civics, History)
- 🤖 **Multi-Provider AI Support** - Choose between Google Gemini and OpenAI models
- 🖼️ **Advanced Image Generation**
  - Nano Banana (Gemini 2.5 Flash)
  - Nano Banana Pro (Gemini 3 Pro)
  - Imagen 4.0
  - GPT Image 1
- 🎬 **Multiple Video Providers**
  - Google Veo 3.1 (highest quality)
  - OpenAI Sora / Sora 2 Pro
  - FAL.ai providers (Kling, Hailuo, Luma Ray2)
- 🎙️ **AI Text-to-Speech** - Gemini TTS for natural voiceovers
- 📝 **Automated Storyboarding** - AI-generated lesson scripts and visual descriptions
- 🔑 **BYOK Support** - Bring your own API keys for cost control

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- API keys for at least one provider:
  - [Google AI Studio](https://aistudio.google.com/apikey) (Gemini)
  - [OpenAI Platform](https://platform.openai.com/api-keys)
  - [FAL.ai](https://fal.ai/) (optional, for additional video providers)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/SquizAI/eduVID.git
   cd eduVID
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env.local` and add your API keys:
   ```bash
   # Required: At least one AI provider
   GEMINI_API_KEY=your-gemini-key-here
   OPENAI_API_KEY=your-openai-key-here

   # Optional: FAL.ai for additional video providers
   FAL_API_KEY=your-fal-key-here

   # Provider preferences (optional)
   IMAGE_PROVIDER=gemini      # Options: gemini, gemini3, imagen, gpt-image
   VIDEO_PROVIDER=veo         # Options: veo, sora, kling, hailuo, luma
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:5173](http://localhost:5173) in your browser

## 🎯 Usage

### Web Interface

1. **Select Topic** - Choose from Florida Standards curriculum
2. **Generate Storyboard** - AI creates lesson script and scene descriptions
3. **Generate Images** - Create visuals for each scene
4. **Generate Videos** - Convert images to animated video clips
5. **Add Voiceover** - Generate AI narration (optional)
6. **Export** - Download complete lesson video

### Script Generation

Generate lessons programmatically using the included scripts:

```bash
# Generate a Geometry lesson with Veo
GEMINI_API_KEY=your-key npx tsx scripts/generateGeometryVoltron.ts

# Generate a Civics lesson with Sora
GEMINI_API_KEY=your-key npx tsx scripts/generateCivicsSora.ts
```

## 🏗️ Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **AI Providers**:
  - Google Gemini (text, image, video, TTS)
  - OpenAI (text, image, video)
  - FAL.ai (video providers)

## 📁 Project Structure

```
├── components/          # React UI components
├── services/           # AI provider integrations
│   ├── geminiService.ts
│   ├── imageProviders.ts
│   ├── videoProviders.ts
│   └── veoProvider.ts
├── scripts/            # Lesson generation scripts
├── FL_standard_json/   # Florida Standards curriculum data
├── types.ts            # TypeScript definitions
└── App.tsx            # Main application
```

## 🔑 API Keys & Providers

### Image Generation

| Provider | Model | Quality | Speed | Cost |
|----------|-------|---------|-------|------|
| Nano Banana | Gemini 2.5 Flash | Good | ⚡ Fast | 💰 Low |
| Nano Banana Pro | Gemini 3 Pro | Excellent | Medium | 💰💰 Medium |
| Imagen 4.0 | Specialized | Excellent | Medium | 💰💰 Medium |
| GPT Image 1 | OpenAI | Excellent | Medium | 💰💰💰 Higher |

### Video Generation

| Provider | Quality | Length | Audio | Cost |
|----------|---------|--------|-------|------|
| Veo 3.1 | Highest | 8s | ✅ Yes | 💰💰💰 Higher |
| Sora 2 Pro | Excellent | 10s | ✅ Yes | 💰💰💰 Higher |
| Kling 2.1 | Good | 5s | ❌ No | 💰💰 Medium |
| Luma Ray2 | Good | 5s | ❌ No | 💰💰 Medium |

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Built with [Google Gemini API](https://ai.google.dev/)
- Powered by [OpenAI](https://openai.com/)
- Video generation via [FAL.ai](https://fal.ai/)
- Curriculum based on Florida Department of Education Standards

---

**Note**: This project requires API keys and may incur costs based on usage. Always monitor your API usage and set appropriate limits.
