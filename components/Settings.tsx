import React, { useState, useEffect } from 'react';
import { VIDEO_PROVIDER_INFO, type VideoProvider } from '../services/videoProviders';

interface SettingsProps {
    isOpen: boolean;
    onClose: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ isOpen, onClose }) => {
    const [googleApiKey, setGoogleApiKey] = useState('');
    const [openaiApiKey, setOpenaiApiKey] = useState('');
    const [falApiKey, setFalApiKey] = useState('');
    const [showGoogleKey, setShowGoogleKey] = useState(false);
    const [showOpenAIKey, setShowOpenAIKey] = useState(false);
    const [showFalKey, setShowFalKey] = useState(false);
    const [selectedVideoProvider, setSelectedVideoProvider] = useState<VideoProvider>('kling');
    const [saveStatus, setSaveStatus] = useState<string | null>(null);

    useEffect(() => {
        // Load saved keys and settings from localStorage on mount
        const savedGoogleKey = localStorage.getItem('eduVid-googleApiKey');
        const savedOpenAIKey = localStorage.getItem('eduVid-openaiApiKey');
        const savedFalKey = localStorage.getItem('eduVid-falApiKey');
        const savedVideoProvider = localStorage.getItem('eduVid-videoProvider') as VideoProvider;

        if (savedGoogleKey) setGoogleApiKey(savedGoogleKey);
        if (savedOpenAIKey) setOpenaiApiKey(savedOpenAIKey);
        if (savedFalKey) setFalApiKey(savedFalKey);
        if (savedVideoProvider) setSelectedVideoProvider(savedVideoProvider);
    }, [isOpen]);

    const handleSave = () => {
        try {
            // Save to localStorage
            if (googleApiKey) {
                localStorage.setItem('eduVid-googleApiKey', googleApiKey);
                // Update the environment variable for immediate use
                process.env.API_KEY = googleApiKey;
            }
            if (openaiApiKey) {
                localStorage.setItem('eduVid-openaiApiKey', openaiApiKey);
                // Update the environment variable for immediate use
                process.env.OPENAI_API_KEY = openaiApiKey;
            }
            if (falApiKey) {
                localStorage.setItem('eduVid-falApiKey', falApiKey);
                process.env.FAL_API_KEY = falApiKey;
            }

            // Save video provider selection
            localStorage.setItem('eduVid-videoProvider', selectedVideoProvider);

            setSaveStatus('✅ Settings saved successfully!');
            setTimeout(() => {
                setSaveStatus(null);
                onClose();
            }, 2000);
        } catch (error) {
            setSaveStatus('❌ Error saving settings');
            console.error('Error saving settings:', error);
        }
    };

    const handleClear = () => {
        localStorage.removeItem('eduVid-googleApiKey');
        localStorage.removeItem('eduVid-openaiApiKey');
        localStorage.removeItem('eduVid-falApiKey');
        setGoogleApiKey('');
        setOpenaiApiKey('');
        setFalApiKey('');
        setSaveStatus('🗑️ API keys cleared');
        setTimeout(() => setSaveStatus(null), 2000);
    };

    // Group providers by their backend
    const falProviders = Object.entries(VIDEO_PROVIDER_INFO).filter(([_, info]) => (info as any).provider === 'fal');
    const directProviders = Object.entries(VIDEO_PROVIDER_INFO).filter(([_, info]) => (info as any).provider !== 'fal');

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b border-slate-700">
                    <h2 className="text-2xl font-bold text-slate-100">Settings</h2>
                    <p className="text-sm text-slate-400 mt-1">Configure your API keys (optional)</p>
                </div>

                <div className="p-6 space-y-6">
                    {/* Video Provider Selection */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-3">
                            Video Generation Provider
                        </label>

                        {/* Fal.ai Providers (Recommended) */}
                        <div className="mb-4">
                            <p className="text-xs text-cyan-400 font-medium mb-2">Fal.ai Providers (Recommended)</p>
                            <div className="space-y-2">
                                {falProviders.map(([key, info]) => (
                                    <label
                                        key={key}
                                        className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                                            selectedVideoProvider === key
                                                ? 'border-cyan-500 bg-cyan-500/10'
                                                : 'border-slate-700 bg-slate-800/40 hover:border-slate-600'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="videoProvider"
                                            value={key}
                                            checked={selectedVideoProvider === key}
                                            onChange={(e) => setSelectedVideoProvider(e.target.value as VideoProvider)}
                                            className="mt-1 text-cyan-500 focus:ring-cyan-500"
                                        />
                                        <div className="flex-1">
                                            <div className="font-medium text-slate-200">{info.name}</div>
                                            <div className="text-xs text-slate-400 mt-0.5">{info.description}</div>
                                            <div className="text-xs text-slate-500 mt-1">
                                                Max: {info.maxDuration}s | ~${info.costPerSecond}/sec
                                            </div>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Direct API Providers */}
                        <div>
                            <p className="text-xs text-slate-500 font-medium mb-2">Direct API Providers</p>
                            <div className="space-y-2">
                                {directProviders.map(([key, info]) => (
                                    <label
                                        key={key}
                                        className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                                            selectedVideoProvider === key
                                                ? 'border-cyan-500 bg-cyan-500/10'
                                                : 'border-slate-700 bg-slate-800/40 hover:border-slate-600'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="videoProvider"
                                            value={key}
                                            checked={selectedVideoProvider === key}
                                            onChange={(e) => setSelectedVideoProvider(e.target.value as VideoProvider)}
                                            className="mt-1 text-cyan-500 focus:ring-cyan-500"
                                        />
                                        <div className="flex-1">
                                            <div className="font-medium text-slate-200">{info.name}</div>
                                            <div className="text-xs text-slate-400 mt-0.5">{info.description}</div>
                                            <div className="text-xs text-slate-500 mt-1">
                                                Max: {info.maxDuration}s | {info.hasAudio ? '🔊 Audio' : '🔇 Silent'} | ~${info.costPerSecond}/sec
                                            </div>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    <hr className="border-slate-700" />

                    {/* Fal.ai API Key */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-2">
                            Fal.ai API Key (Kling, Hailuo, Luma, etc.)
                        </label>
                        <div className="relative">
                            <input
                                type={showFalKey ? 'text' : 'password'}
                                value={falApiKey}
                                onChange={(e) => setFalApiKey(e.target.value)}
                                placeholder="Enter your Fal.ai API key..."
                                className="w-full bg-slate-800/60 border border-slate-700 rounded-lg p-3 pr-20 text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-colors"
                            />
                            <button
                                type="button"
                                onClick={() => setShowFalKey(!showFalKey)}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-200 bg-slate-700 px-3 py-1.5 rounded transition-colors"
                            >
                                {showFalKey ? 'Hide' : 'Show'}
                            </button>
                        </div>
                        <p className="text-xs text-slate-500 mt-2">
                            Get your key from{' '}
                            <a
                                href="https://fal.ai/dashboard/keys"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-cyan-400 hover:text-cyan-300 underline"
                            >
                                Fal.ai Dashboard
                            </a>
                            {' '}- Access 600+ AI models including Kling 2.1, Hailuo, Luma
                        </p>
                    </div>

                    {/* Google API Key */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-2">
                            Google API Key (Gemini, Imagen, Veo)
                        </label>
                        <div className="relative">
                            <input
                                type={showGoogleKey ? 'text' : 'password'}
                                value={googleApiKey}
                                onChange={(e) => setGoogleApiKey(e.target.value)}
                                placeholder="Enter your Google API key..."
                                className="w-full bg-slate-800/60 border border-slate-700 rounded-lg p-3 pr-20 text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-colors"
                            />
                            <button
                                type="button"
                                onClick={() => setShowGoogleKey(!showGoogleKey)}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-200 bg-slate-700 px-3 py-1.5 rounded transition-colors"
                            >
                                {showGoogleKey ? 'Hide' : 'Show'}
                            </button>
                        </div>
                        <p className="text-xs text-slate-500 mt-2">
                            Get your key from{' '}
                            <a
                                href="https://aistudio.google.com/app/apikey"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-cyan-400 hover:text-cyan-300 underline"
                            >
                                Google AI Studio
                            </a>
                        </p>
                    </div>

                    {/* OpenAI API Key */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-2">
                            OpenAI API Key (Sora, DALL-E, GPT Image)
                        </label>
                        <div className="relative">
                            <input
                                type={showOpenAIKey ? 'text' : 'password'}
                                value={openaiApiKey}
                                onChange={(e) => setOpenaiApiKey(e.target.value)}
                                placeholder="Enter your OpenAI API key..."
                                className="w-full bg-slate-800/60 border border-slate-700 rounded-lg p-3 pr-20 text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-colors"
                            />
                            <button
                                type="button"
                                onClick={() => setShowOpenAIKey(!showOpenAIKey)}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-200 bg-slate-700 px-3 py-1.5 rounded transition-colors"
                            >
                                {showOpenAIKey ? 'Hide' : 'Show'}
                            </button>
                        </div>
                        <p className="text-xs text-slate-500 mt-2">
                            Get your key from{' '}
                            <a
                                href="https://platform.openai.com/api-keys"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-cyan-400 hover:text-cyan-300 underline"
                            >
                                OpenAI Platform
                            </a>
                        </p>
                    </div>

                    {saveStatus && (
                        <div className="bg-slate-800/80 border border-slate-600 rounded-lg p-3 text-sm text-slate-200 text-center">
                            {saveStatus}
                        </div>
                    )}
                </div>

                <div className="p-6 border-t border-slate-700 flex justify-between items-center">
                    <button
                        onClick={handleClear}
                        className="text-sm text-red-400 hover:text-red-300 transition-colors"
                    >
                        Clear All Keys
                    </button>
                    <div className="flex gap-3">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-slate-400 hover:text-slate-200 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-lg transition-colors shadow-lg"
                        >
                            Save Keys
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
