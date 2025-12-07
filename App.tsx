import React, { useState, useCallback, useEffect } from 'react';
import { TopicSelector } from './components/TopicSelector';
import { ScriptGenerator } from './components/ScriptGenerator';
import { generateStoryboard, generateImage, generateVideo, generateSpeech, extendVideo } from './services/geminiService';
import { ScienceIcon } from './components/icons/ScienceIcon';
import type { Scene, GeneratedVideo } from './types';
import { LoadingSpinner } from './components/LoadingSpinner';
import { AlertTriangleIcon } from './components/icons/AlertTriangleIcon';
import { Sidebar } from './components/Sidebar';
import { Settings } from './components/Settings';
import { VIDEO_PROVIDER_INFO, type VideoProvider } from './services/videoProviders';

// Custom hook to manage state with localStorage persistence
function usePersistentState<T>(key: string, initialState: T): [T, React.Dispatch<React.SetStateAction<T>>] {
    const [state, setState] = useState<T>(() => {
        try {
            const storedValue = localStorage.getItem(key);
            if (storedValue && storedValue !== "undefined") {
                return JSON.parse(storedValue);
            }
            return initialState;
        } catch (error) {
            console.error(`Error reading localStorage key “${key}”:`, error);
            return initialState;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(key, JSON.stringify(state));
        } catch (error) {
            console.error(`Error setting localStorage key “${key}”:`, error);
        }
    }, [key, state]);

    return [state, setState];
}


const App: React.FC = () => {
    // Persistent State (lightweight metadata only)
    const [selectedStyle, setSelectedStyle] = usePersistentState<string>('eduVid-selectedStyle', '');
    const [characterDescription, setCharacterDescription] = usePersistentState<string>('eduVid-characterDescription', '');
    const [currentLesson, setCurrentLesson] = usePersistentState<{ grade: string; subject: string; topic: string; objectives: string[]; standardCodes: string[] } | null>('eduVid-currentLesson', null);

    // Session State (not persisted - contains large video data that exceeds localStorage quota)
    const [storyboard, setStoryboard] = useState<Scene[]>([]);
    const [videoLog, setVideoLog] = useState<GeneratedVideo[]>([]);

    // Transient State
    const [isLoadingStoryboard, setIsLoadingStoryboard] = useState(false);
    const [error, setError] = useState<string | null>(null);
    // Auto-enable API key if not in AI Studio (standalone mode with .env.local)
    const [isApiKeySelected, setIsApiKeySelected] = useState(
        typeof window !== 'undefined' && !window.aistudio ? true : false
    );
    const [selectedScenes, setSelectedScenes] = useState<Set<string>>(new Set());
    const [isLibraryOpen, setIsLibraryOpen] = useState(true);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);

    // Clean up old localStorage entries that may contain large video data
    useEffect(() => {
        try {
            localStorage.removeItem('eduVid-storyboard');
            localStorage.removeItem('eduVid-videoLog');
        } catch (e) {
            console.warn('Failed to clean up old localStorage entries:', e);
        }
    }, []);

    useEffect(() => {
        const checkApiKey = async () => {
            if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
                const hasKey = await window.aistudio.hasSelectedApiKey();
                setIsApiKeySelected(hasKey);
            }
        };
        checkApiKey();
    }, []);

    const handleGenerateStoryboard = useCallback(async (grade: string, subject: string, topic: string, context: string, style: string, objectives: string[], duration: string, character: string, standardCodes: string[], sceneDuration: number) => {
        setIsLoadingStoryboard(true);
        setError(null);
        setStoryboard([]);
        setSelectedScenes(new Set());
        setSelectedStyle(style);
        setCharacterDescription(character);
        setCurrentLesson({ grade, subject, topic, objectives, standardCodes });

        try {
            const scenesData = await generateStoryboard(topic, context, objectives, duration, character, sceneDuration);
            const newStoryboard: Scene[] = scenesData.map(sceneData => ({
                id: crypto.randomUUID(),
                script: sceneData.script,
                startDescription: sceneData.start_description,
                endDescription: sceneData.end_description,
                isGeneratingStartImage: false,
                isGeneratingEndImage: false,
                videoGenerationState: { isLoading: false, statusMessage: '', progress: 0 },
                videoObject: undefined,
                extensionCount: 0,
            }));
            setStoryboard(newStoryboard);
        } catch (e) {
            setError('Failed to generate storyboard. Please try again.');
            console.error(e);
        } finally {
            setIsLoadingStoryboard(false);
        }
    }, [setStoryboard, setSelectedStyle, setCharacterDescription, setCurrentLesson]);

    const handleImageUploadForScene = useCallback((sceneId: string, imageType: 'start' | 'end', file: File) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const b64 = (event.target?.result as string)?.split(',')[1];
            if (b64) {
                setStoryboard(prev => prev.map(s => {
                    if (s.id === sceneId) {
                        return {
                            ...s,
                            [imageType === 'start' ? 'startImageB64' : 'endImageB64']: b64,
                        };
                    }
                    return s;
                }));
            }
        };
        reader.onerror = (error) => {
            console.error("Error reading file:", error);
            setError("Failed to read image file.");
        };
        reader.readAsDataURL(file);
    }, [setStoryboard]);

    const handleUpdateScene = useCallback((sceneId: string, updates: Partial<Scene>) => {
        setStoryboard(prev => prev.map(scene =>
            scene.id === sceneId
                ? { ...scene, ...updates }
                : scene
        ));
    }, [setStoryboard]);

    const handleGenerateImagesForScene = useCallback(async (sceneId: string) => {
        const scene = storyboard.find(s => s.id === sceneId);
        if (!scene || !selectedStyle) return;

        setError(null);
        setStoryboard(prev => prev.map(s => s.id === sceneId ? { ...s, isGeneratingStartImage: true, isGeneratingEndImage: true } : s));

        try {
            const requests = [];
            if (!scene.startImageB64) {
                // Use custom description if provided, otherwise use AI-generated
                const startDesc = scene.customStartDescription || scene.startDescription;
                requests.push(generateImage(startDesc, selectedStyle, characterDescription));
            } else {
                 requests.push(Promise.resolve(scene.startImageB64)); // Use existing image
            }

            if (!scene.endImageB64) {
                // Use custom description if provided, otherwise use AI-generated
                const endDesc = scene.customEndDescription || scene.endDescription;
                requests.push(generateImage(endDesc, selectedStyle, characterDescription));
            } else {
                 requests.push(Promise.resolve(scene.endImageB64)); // Use existing image
            }

            const [startImageB64, endImageB64] = await Promise.all(requests);
            
            setStoryboard(prev => prev.map(s => s.id === sceneId ? { ...s, startImageB64, endImageB64, isGeneratingStartImage: false, isGeneratingEndImage: false } : s));
        } catch (e) {
            setError(`Failed to generate images for scene. Please try again.`);
            setStoryboard(prev => prev.map(s => s.id === sceneId ? { ...s, isGeneratingStartImage: false, isGeneratingEndImage: false } : s));
            console.error(e);
            throw e; // Re-throw to be caught by the bulk handler
        }
    }, [storyboard, selectedStyle, characterDescription, setStoryboard]);

    const handleBulkGenerateImages = async () => {
        setError(null);
        const scenesToGenerate = storyboard.filter(s => selectedScenes.has(s.id));

        for (const scene of scenesToGenerate) {
            // Only generate if at least one image is missing
            if (!scene.startImageB64 || !scene.endImageB64) {
                try {
                    await handleGenerateImagesForScene(scene.id);
                } catch (e) {
                    // Error is already set in handleGenerateImagesForScene
                    // Stop the bulk generation process on the first error
                    break;
                }
            }
        }
    };
    
    const handleApiError = (e: any, sceneId: string) => {
        let errorMessage = 'An unknown error occurred. Please check the console for details and try again.';
        if (e.message) {
            if (e.message.includes("Requested entity was not found")) {
                errorMessage = "API Key not found or invalid. Please select a valid key and try again.";
                setIsApiKeySelected(false);
            } else if (e.message.toLowerCase().includes("rate limit")) {
                errorMessage = "API rate limit exceeded. Please wait a minute before trying again.";
            } else if (e.message.toLowerCase().includes("quota")) {
                errorMessage = "You have exceeded your API quota. Please check your project's quota limits and billing status.";
            } else {
                errorMessage = e.message;
            }
        }
        setError(errorMessage);
        console.error(e);
        setStoryboard(prev => prev.map(s =>
            s.id === sceneId
                ? { ...s, videoGenerationState: { isLoading: false, statusMessage: 'Error', progress: 0 } }
                : s
        ));
    };


    const handleGenerateVideoForScene = useCallback(async (sceneId: string, sceneNumber: number) => {
        const scene = storyboard.find(s => s.id === sceneId);
        if (!scene || !selectedStyle || (!scene.startImageB64 && !scene.endImageB64)) return;

        setError(null);

        const onProgress = (message: string, progress: number) => {
            setStoryboard(prev => prev.map(s =>
                s.id === sceneId
                    ? { ...s, videoGenerationState: { isLoading: true, statusMessage: message, progress } }
                    : s
            ));
        };

        onProgress('Initializing...', 5);

        // Read video generation settings from localStorage
        const sceneDuration = Number(localStorage.getItem('eduVid-sceneDuration')) || 8;
        const resolution = (localStorage.getItem('eduVid-resolution') as '720p' | '1080p') || '720p';
        const aspectRatio = (localStorage.getItem('eduVid-aspectRatio') as '16:9' | '9:16') || '16:9';
        const videoProvider = (localStorage.getItem('eduVid-videoProvider') as VideoProvider) || 'sora';

        // Check if the selected provider has built-in audio
        const providerHasAudio = VIDEO_PROVIDER_INFO[videoProvider]?.hasAudio ?? false;

        try {
            // Use custom descriptions and script if provided, otherwise use AI-generated
            const startDesc = scene.customStartDescription || scene.startDescription;
            const endDesc = scene.customEndDescription || scene.endDescription;
            const script = scene.customScript || scene.script;

            // Step 1: Generate video (with or without audio depending on provider)
            onProgress(providerHasAudio ? 'Generating video with audio...' : 'Generating silent video...', 10);
            const { url: videoDataUrl, videoObject } = await generateVideo(
                startDesc,
                endDesc,
                scene.startImageB64,
                scene.endImageB64,
                (msg, prog) => onProgress(msg, 10 + Math.round(prog * (providerHasAudio ? 0.85 : 0.7))), // Scale progress appropriately
                selectedStyle,
                characterDescription,
                script, // Pass script to providers with built-in audio (like Sora)
                sceneDuration,
                resolution,
                aspectRatio
            );

            // Step 2: Generate separate narration only if provider doesn't have built-in audio
            let audioDataUrl: string | undefined;
            if (!providerHasAudio) {
                onProgress('Generating narration...', 85);
                audioDataUrl = await generateSpeech(script);
            }

            onProgress('Finalizing scene...', 95);

            setStoryboard(prev => prev.map(s =>
                s.id === sceneId
                    ? { ...s, videoDataUrl, audioDataUrl, videoObject, extensionCount: 0, videoGenerationState: { isLoading: false, statusMessage: 'Complete!', progress: 100 } }
                    : s
            ));

            if (currentLesson) {
                const newLogEntry: GeneratedVideo = {
                    id: crypto.randomUUID(),
                    videoDataUrl: videoDataUrl,
                    audioDataUrl: audioDataUrl,
                    grade: currentLesson.grade,
                    subject: currentLesson.subject,
                    topic: currentLesson.topic,
                    sceneNumber: sceneNumber,
                    associatedStandards: currentLesson.standardCodes,
                };
                setVideoLog(prev => [newLogEntry, ...prev]);
                setIsLibraryOpen(true);
            }

        } catch (e: any) {
            handleApiError(e, sceneId);
        }
    }, [storyboard, selectedStyle, characterDescription, currentLesson, setStoryboard, setVideoLog]);
    
    const handleExtendVideoForScene = useCallback(async (sceneId: string, prompt: string) => {
        const scene = storyboard.find(s => s.id === sceneId);
        if (!scene || !scene.videoObject || scene.extensionCount >= 20 || !prompt) return;

        setError(null);

        const onProgress = (message: string, progress: number) => {
            setStoryboard(prev => prev.map(s =>
                s.id === sceneId
                    ? { ...s, videoGenerationState: { isLoading: true, statusMessage: message, progress } }
                    : s
            ));
        };
        
        onProgress('Initializing video extension...', 5);

        try {
             const { url: newVideoDataUrl, videoObject: newVideoObject } = await extendVideo(
                prompt,
                scene.videoObject,
                onProgress
            );
            
            // Note: The extended video will be silent.
            setStoryboard(prev => prev.map(s => {
                if (s.id === sceneId) {
                    const updatedExtensionCount = s.extensionCount + 1;
                    return {
                        ...s,
                        videoDataUrl: newVideoDataUrl,
                        videoObject: newVideoObject,
                        extensionCount: updatedExtensionCount,
                        videoGenerationState: { isLoading: false, statusMessage: `Extension ${updatedExtensionCount} Complete!`, progress: 100 }
                    };
                }
                return s;
            }));

        } catch(e: any) {
             handleApiError(e, sceneId);
        }

    }, [storyboard, setStoryboard]);


    const handleToggleSceneSelection = (sceneId: string) => {
        setSelectedScenes(prev => {
            const newSelection = new Set(prev);
            if (newSelection.has(sceneId)) {
                newSelection.delete(sceneId);
            } else {
                newSelection.add(sceneId);
            }
            return newSelection;
        });
    };

    const handleToggleSelectAll = () => {
        if (selectedScenes.size === storyboard.length) {
            setSelectedScenes(new Set());
        } else {
            setSelectedScenes(new Set(storyboard.map(s => s.id)));
        }
    };


    const handleRestart = () => {
        setStoryboard([]);
        setCurrentLesson(null);
        setVideoLog([]);
        setSelectedStyle('');
        setCharacterDescription('');
        setError(null);
        setSelectedScenes(new Set());
    };

    return (
        <div className="min-h-screen font-sans flex">
            <Sidebar 
                isOpen={isLibraryOpen}
                onToggle={() => setIsLibraryOpen(prev => !prev)}
                generatedVideos={videoLog}
                onRestart={handleRestart}
                showRestart={storyboard.length > 0 && !isLoadingStoryboard}
            />
            
            <div className={`flex-grow transition-all duration-300 ease-in-out ${isLibraryOpen ? 'md:ml-80 lg:ml-96' : 'ml-0'}`}>
                <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
                    <header className="text-center mb-12 relative">
                         <div className="inline-block">
                            <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-400">
                                EduVid Creator
                            </h1>
                            <p className="text-lg text-slate-400 mt-2">Curriculum-Aligned Video Lessons</p>
                        </div>
                        <button
                            onClick={() => setIsSettingsOpen(true)}
                            className="absolute top-0 right-0 p-2 text-slate-400 hover:text-cyan-400 transition-colors"
                            title="Settings"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </button>
                    </header>

                    <main className="space-y-16">
                        {error && (
                            <div className="bg-red-900/50 border border-red-500/50 text-red-300 px-4 py-3 rounded-lg flex items-center gap-4 shadow-lg" role="alert">
                                <AlertTriangleIcon className="w-6 h-6 text-red-400 flex-shrink-0" />
                                <div>
                                    <strong className="font-semibold">An error occurred</strong>
                                    <span className="block text-sm sm:inline mt-1 sm:mt-0 sm:ml-2">{error}</span>
                                </div>
                            </div>
                        )}
                        
                        <TopicSelector 
                            onGenerateStoryboard={handleGenerateStoryboard}
                            isLoading={isLoadingStoryboard}
                        />

                        {isLoadingStoryboard && (
                             <div className="flex flex-col justify-center items-center gap-4 bg-slate-800/80 p-10 rounded-2xl border border-slate-700 text-center shadow-2xl">
                                <LoadingSpinner />
                                <p className="text-xl font-semibold text-slate-100">Building Your Storyboard</p>
                                <p className="text-slate-400 max-w-sm">Gemini is crafting a scene-by-scene plan for your lesson. This may take a moment...</p>
                             </div>
                        )}

                        {storyboard.length > 0 && !isLoadingStoryboard && (
                            <ScriptGenerator
                                storyboard={storyboard}
                                selectedScenes={selectedScenes}
                                onToggleSceneSelection={handleToggleSceneSelection}
                                onToggleSelectAll={handleToggleSelectAll}
                                onBulkGenerateImages={handleBulkGenerateImages}
                                onImageUpload={handleImageUploadForScene}
                                onGenerateVideo={handleGenerateVideoForScene}
                                onExtendVideo={handleExtendVideoForScene}
                                onUpdateScene={handleUpdateScene}
                                isApiKeySelected={isApiKeySelected}
                                setIsApiKeySelected={setIsApiKeySelected}
                            />
                        )}

                    </main>

                     <footer className="text-center mt-24 text-slate-600 text-xs">
                        <p>Powered by Google's Gemini, Imagen & Veo models + OpenAI's Sora & GPT Image</p>
                    </footer>
                </div>
            </div>

            <Settings
                isOpen={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
            />
        </div>
    );
};

export default App;