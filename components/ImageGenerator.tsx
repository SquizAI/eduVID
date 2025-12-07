import React, { useRef, useState } from 'react';
import { LoadingSpinner } from './LoadingSpinner';
import type { Scene } from '../types';
import { VideoIcon } from './icons/VideoIcon';
import { FilmReelIcon } from './icons/FilmReelIcon';
import { KeyIcon } from './icons/KeyIcon';
import { InfoIcon } from './icons/InfoIcon';
import { UploadIcon } from './icons/UploadIcon';
import { WandSparklesIcon } from './icons/WandSparklesIcon';

interface SceneCardProps {
    scene: Scene;
    sceneNumber: number;
    isSelected: boolean;
    onToggleSelection: (sceneId: string) => void;
    onImageUpload: (sceneId: string, imageType: 'start' | 'end', file: File) => void;
    onGenerateVideo: (sceneId: string, sceneNumber: number) => void;
    onExtendVideo: (sceneId: string, prompt: string) => void;
    onUpdateScene: (sceneId: string, updates: Partial<Scene>) => void;
    isApiKeySelected: boolean;
    setIsApiKeySelected: React.Dispatch<React.SetStateAction<boolean>>;
}

const ImageUploadPlaceholder: React.FC<{ onFileSelect: (file: File) => void, title: string, isGenerating: boolean }> = ({ onFileSelect, title, isGenerating }) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            onFileSelect(event.target.files[0]);
        }
    };
    return (
         <div className="w-1/2 h-full bg-slate-900/50 border-slate-700/80 border-dashed border-2 rounded-lg flex flex-col items-center justify-center p-2 text-center">
            {isGenerating ? (
                <>
                    <LoadingSpinner />
                    <p className="mt-2 text-xs font-medium text-slate-400">Generating...</p>
                </>
            ): (
                 <>
                    <input type="file" ref={inputRef} onChange={handleFileChange} accept="image/png, image/jpeg" className="hidden" />
                    <button onClick={() => inputRef.current?.click()} className="p-2 rounded-full bg-slate-700/50 hover:bg-slate-600/50 transition-colors">
                        <UploadIcon className="w-5 h-5 text-slate-300" />
                    </button>
                    <p className="text-[10px] mt-1.5 font-semibold text-slate-400 uppercase tracking-wider">{title} Frame</p>
                    <p className="text-[10px] text-slate-500">Upload or Generate</p>
                </>
            )}
        </div>
    )
}


export const SceneCard: React.FC<SceneCardProps> = ({ scene, sceneNumber, isSelected, onToggleSelection, onImageUpload, onGenerateVideo, onExtendVideo, onUpdateScene, isApiKeySelected, setIsApiKeySelected }) => {
    const { videoGenerationState } = scene;
    const [showExtensionInput, setShowExtensionInput] = useState(false);
    const [extensionPrompt, setExtensionPrompt] = useState('');
    const [isEditMode, setIsEditMode] = useState(false);

    const videoRef = useRef<HTMLVideoElement>(null);
    const audioRef = useRef<HTMLAudioElement>(null);
    
    const handleSelectKey = async () => {
        if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
            await window.aistudio.openSelectKey();
            setIsApiKeySelected(true); 
        }
    };
    
    const isGeneratingImages = scene.isGeneratingStartImage || scene.isGeneratingEndImage;
    const isGenerating = isGeneratingImages || videoGenerationState.isLoading;
    const areBothImagesReady = !!scene.startImageB64 && !!scene.endImageB64;
    
    const cardBorderColor = isSelected 
        ? 'border-cyan-400/80 shadow-2xl shadow-cyan-500/20'
        : 'border-slate-700/80 group-hover:border-cyan-400/50';

    const handleGenerateExtension = () => {
        if (extensionPrompt.trim()) {
            onExtendVideo(scene.id, extensionPrompt);
            setShowExtensionInput(false);
            setExtensionPrompt('');
        }
    }

    const syncPlayback = () => {
        if (!videoRef.current || !audioRef.current) return;
        if (videoRef.current.paused) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
    };

    const syncTime = () => {
        if (videoRef.current && audioRef.current) {
            audioRef.current.currentTime = videoRef.current.currentTime;
        }
    };


    return (
        <div className={`bg-slate-900/40 backdrop-blur-xl p-4 rounded-2xl border flex flex-col h-full transition-all duration-300 relative ${cardBorderColor}`}>
            
            <div className="absolute top-3 right-3 z-10">
                <input 
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onToggleSelection(scene.id)}
                    className="h-5 w-5 rounded bg-slate-900/50 border-slate-600 text-cyan-500 focus:ring-2 focus:ring-offset-0 focus:ring-offset-transparent focus:ring-cyan-600 cursor-pointer"
                    aria-label={`Select scene ${sceneNumber}`}
                />
            </div>
            
            <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-bold text-slate-100">Scene {sceneNumber}</h3>
                <button
                    onClick={() => setIsEditMode(!isEditMode)}
                    className="text-xs px-3 py-1 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 transition-colors"
                >
                    {isEditMode ? '✓ Done' : '✎ Edit'}
                </button>
            </div>

            {!isEditMode ? (
                <>
                    <div className="text-slate-400 text-sm mb-4 flex-grow space-y-3 border-t border-b border-slate-700/50 py-3">
                        <p className="text-xs leading-relaxed">
                            <span className="font-semibold text-cyan-400/80">Start:</span> {scene.customStartDescription || scene.startDescription}
                        </p>
                        <p className="text-xs leading-relaxed">
                            <span className="font-semibold text-teal-400/80">End:</span> {scene.customEndDescription || scene.endDescription}
                        </p>
                    </div>

                    <div className="text-slate-300 text-sm bg-slate-900/40 p-3 rounded-md border border-slate-700/60 my-4">
                        <p className="text-xs leading-relaxed">
                            <span className="font-semibold text-amber-400/80">Script:</span> {scene.customScript || scene.script}
                        </p>
                    </div>
                </>
            ) : (
                <div className="space-y-4 mb-4 border-t border-slate-700/50 pt-3">
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1">Scene Context / Instructions (Optional)</label>
                        <textarea
                            value={scene.sceneContext || ''}
                            onChange={(e) => onUpdateScene(scene.id, { sceneContext: e.target.value })}
                            placeholder="Add specific context or instructions for this scene (e.g., 'Show mitochondria in realistic cellular environment')"
                            className="w-full bg-slate-800/60 border border-slate-700 rounded-lg p-2 text-sm text-slate-200 placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-colors resize-none"
                            rows={2}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-cyan-400/80 mb-1">
                            Start Description {scene.customStartDescription && '(Custom)'}
                        </label>
                        <textarea
                            value={scene.customStartDescription || ''}
                            onChange={(e) => onUpdateScene(scene.id, { customStartDescription: e.target.value })}
                            placeholder={`Default: ${scene.startDescription}`}
                            className="w-full bg-slate-800/60 border border-slate-700 rounded-lg p-2 text-sm text-slate-200 placeholder:text-slate-600 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-colors resize-none"
                            rows={2}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-teal-400/80 mb-1">
                            End Description {scene.customEndDescription && '(Custom)'}
                        </label>
                        <textarea
                            value={scene.customEndDescription || ''}
                            onChange={(e) => onUpdateScene(scene.id, { customEndDescription: e.target.value })}
                            placeholder={`Default: ${scene.endDescription}`}
                            className="w-full bg-slate-800/60 border border-slate-700 rounded-lg p-2 text-sm text-slate-200 placeholder:text-slate-600 focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 transition-colors resize-none"
                            rows={2}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-amber-400/80 mb-1">
                            Narration Script {scene.customScript && '(Custom)'}
                        </label>
                        <textarea
                            value={scene.customScript || ''}
                            onChange={(e) => onUpdateScene(scene.id, { customScript: e.target.value })}
                            placeholder={`Default: ${scene.script}`}
                            className="w-full bg-slate-800/60 border border-slate-700 rounded-lg p-2 text-sm text-slate-200 placeholder:text-slate-600 focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-colors resize-none"
                            rows={3}
                        />
                    </div>
                    <button
                        onClick={() => onUpdateScene(scene.id, {
                            customStartDescription: undefined,
                            customEndDescription: undefined,
                            customScript: undefined,
                            sceneContext: undefined
                        })}
                        className="text-xs text-red-400 hover:text-red-300 transition-colors"
                    >
                        Reset to AI-generated defaults
                    </button>
                </div>
            )}
            
            <div className="mt-auto space-y-4">
                 <div className="aspect-video w-full bg-slate-900/70 rounded-lg border border-slate-700 flex items-center justify-center overflow-hidden relative">
                    {scene.videoDataUrl ? (
                         <div className="w-full h-full bg-black relative">
                            <video
                                ref={videoRef}
                                key={scene.videoDataUrl}
                                src={scene.videoDataUrl}
                                controls
                                loop
                                className="w-full h-full object-cover"
                                onPlay={syncPlayback}
                                onPause={syncPlayback}
                                onSeeking={syncTime}
                            />
                            {scene.audioDataUrl && <audio ref={audioRef} src={scene.audioDataUrl} loop />}
                             {videoGenerationState.isLoading && (
                                <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center p-4 z-10">
                                    <div className="w-full max-w-xs space-y-3">
                                        <div className="flex justify-center">
                                            <LoadingSpinner />
                                        </div>
                                        <div className="relative">
                                            <div className="flex mb-2 items-center justify-between">
                                                <span className="text-xs font-semibold text-slate-300">{videoGenerationState.statusMessage}</span>
                                                <span className="text-xs font-semibold text-cyan-300">{videoGenerationState.progress}%</span>
                                            </div>
                                            <div className="overflow-hidden h-2.5 text-xs flex rounded-full bg-slate-700 border border-slate-600">
                                                <div style={{ width: `${videoGenerationState.progress}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-cyan-500 to-teal-400 transition-all duration-500"></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                         <div className="relative w-full h-full">
                            <div className="flex w-full h-full items-center justify-center gap-2 p-2">
                               {scene.startImageB64 ? (
                                 <div className="w-1/2 h-full relative">
                                   <img src={`data:image/png;base64,${scene.startImageB64}`} alt={`Scene ${sceneNumber} start frame`} className="w-full h-full object-cover rounded-md" />
                                   <div className="absolute bottom-0 left-0 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded-tr-md font-semibold">START</div>
                                 </div>
                               ) : (
                                <ImageUploadPlaceholder onFileSelect={(file) => onImageUpload(scene.id, 'start', file)} title="Start" isGenerating={scene.isGeneratingStartImage} />
                               )}
                               {scene.endImageB64 ? (
                                 <div className="w-1/2 h-full relative">
                                   <img src={`data:image/png;base64,${scene.endImageB64}`} alt={`Scene ${sceneNumber} end frame`} className="w-full h-full object-cover rounded-md" />
                                   <div className="absolute bottom-0 left-0 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded-tr-md font-semibold">END</div>
                                 </div>
                               ) : (
                                 <ImageUploadPlaceholder onFileSelect={(file) => onImageUpload(scene.id, 'end', file)} title="End" isGenerating={scene.isGeneratingEndImage} />
                               )}
                            </div>
                             {videoGenerationState.isLoading && (
                                <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-center p-4 z-10 rounded-lg">
                                    <div className="w-full max-w-xs space-y-3 text-center">
                                        <div className="flex justify-center"><LoadingSpinner /></div>
                                        <p className="text-sm font-semibold text-slate-300">{videoGenerationState.statusMessage}</p>
                                        <div className="overflow-hidden h-2.5 text-xs flex rounded-full bg-slate-700 border border-slate-600">
                                            <div style={{ width: `${videoGenerationState.progress}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-cyan-500 to-teal-400 transition-all duration-500"></div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
                
                 {areBothImagesReady && !scene.videoDataUrl && !isGenerating && (
                    <div className="flex flex-col gap-3 pt-2">
                        {!isApiKeySelected ? (
                            <div className="bg-amber-900/50 border border-amber-500/30 text-amber-200 px-3 py-2 rounded-lg text-xs space-y-2 shadow-lg">
                                <div className="flex items-center gap-2 font-semibold">
                                    <InfoIcon className="w-4 h-4" />
                                    <p>Veo requires an API Key</p>
                                </div>
                                <p className="text-amber-300/80">Select a project with the Gemini API enabled to generate videos.</p>
                                <button onClick={handleSelectKey} className="mt-2 w-full bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold py-1.5 px-3 rounded-md transition-colors flex items-center justify-center gap-1.5 shadow-md hover:shadow-amber-500/30">
                                    <KeyIcon className="w-4 h-4" />
                                    Select API Key
                                </button>
                                 <p className="mt-1.5 text-center text-amber-300/60"><a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="underline hover:text-amber-200">Learn about billing</a></p>
                            </div>
                        ) : (
                            <button
                                onClick={() => onGenerateVideo(scene.id, sceneNumber)}
                                disabled={isGenerating || !isApiKeySelected}
                                className="w-full bg-gradient-to-r from-teal-500 to-emerald-500 hover:brightness-110 disabled:from-slate-700 disabled:to-slate-800 disabled:cursor-not-allowed disabled:brightness-100 text-white font-bold py-2.5 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 disabled:shadow-none"
                            >
                                {videoGenerationState.isLoading ? <LoadingSpinner/> : <VideoIcon className="w-5 h-5" />}
                                {videoGenerationState.isLoading ? 'Animating Scene...' : 'Generate Video'}
                            </button>
                        )}
                    </div>
                 )}

                 {scene.videoDataUrl && !isGenerating && (
                    <div className="pt-2 border-t border-slate-700/50 space-y-3">
                        {showExtensionInput ? (
                             <div className="space-y-2">
                                <label htmlFor={`extend-prompt-${scene.id}`} className="text-xs font-semibold text-slate-300">
                                    Describe what happens next... ({scene.extensionCount}/20 extensions used)
                                </label>
                                <textarea
                                    id={`extend-prompt-${scene.id}`}
                                    value={extensionPrompt}
                                    onChange={(e) => setExtensionPrompt(e.target.value)}
                                    rows={2}
                                    className="w-full text-sm bg-slate-800/60 backdrop-blur-sm border border-slate-600 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-colors placeholder:text-slate-500 shadow-inner"
                                    placeholder="e.g., 'the camera zooms out to show the entire solar system'"
                                />
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleGenerateExtension}
                                        disabled={!extensionPrompt.trim() || scene.extensionCount >= 20}
                                        className="flex-grow bg-gradient-to-r from-indigo-500 to-purple-500 hover:brightness-110 disabled:from-slate-700 disabled:to-slate-800 disabled:cursor-not-allowed disabled:brightness-100 text-white font-bold py-2 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 disabled:shadow-none"
                                    >
                                        <WandSparklesIcon className="w-5 h-5" />
                                        Generate Extension
                                    </button>
                                     <button onClick={() => setShowExtensionInput(false)} className="px-3 py-2 text-xs font-semibold text-slate-300 bg-slate-700/50 border border-slate-600 rounded-lg hover:bg-slate-700">
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : (
                             <button
                                onClick={() => setShowExtensionInput(true)}
                                disabled={scene.extensionCount >= 20}
                                className="w-full bg-gradient-to-r from-slate-700 to-slate-800 hover:brightness-125 disabled:from-slate-800 disabled:to-slate-900 disabled:cursor-not-allowed disabled:text-slate-500 text-white font-bold py-2 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 shadow-md"
                            >
                                <WandSparklesIcon className="w-5 h-5" />
                                Extend Scene ({scene.extensionCount}/20)
                            </button>
                        )}
                        {scene.extensionCount >= 20 && <p className="text-xs text-center text-slate-500 font-medium">Maximum extensions reached for this scene.</p>}
                    </div>
                 )}
            </div>
        </div>
    );
};