import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    // Generate random port between 6000-9000 to avoid standard ports
    const randomPort = Math.floor(Math.random() * 3000) + 6000;
    return {
      server: {
        port: randomPort,
        host: '0.0.0.0',
        strictPort: false,
      },
      plugins: [react()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.OPENAI_API_KEY': JSON.stringify(env.OPENAI_API_KEY),
        'process.env.FAL_API_KEY': JSON.stringify(env.FAL_API_KEY),
        'process.env.VIDEO_PROVIDER': JSON.stringify(env.VIDEO_PROVIDER || 'kling')
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
