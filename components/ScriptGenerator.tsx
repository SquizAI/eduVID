import React, { useMemo } from 'react';
import type { Scene } from '../types';
import { SceneCard } from './ImageGenerator';
import { StoryboardIcon } from './icons/StoryboardIcon';
import { ImageIcon } from './icons/ImageIcon';
import { LoadingSpinner } from './LoadingSpinner';

interface StoryboardViewProps {
    storyboard: Scene[];
    selectedScenes: Set<string>;
    onToggleSceneSelection: (sceneId: string) => void;
    onToggleSelectAll: () => void;
    onBulkGenerateImages: () => void;
    onImageUpload: (sceneId: string, imageType: 'start' | 'end', file: File) => void;
    onGenerateVideo: (sceneId: string, sceneNumber: number) => void;
    onExtendVideo: (sceneId: string, prompt: string) => void;
    onUpdateScene: (sceneId: string, updates: Partial<Scene>) => void;
    isApiKeySelected: boolean;
    setIsApiKeySelected: React.Dispatch<React.SetStateAction<boolean>>;
}

export const ScriptGenerator: React.FC<StoryboardViewProps> = ({
    storyboard,
    selectedScenes,
    onToggleSceneSelection,
    onToggleSelectAll,
    onBulkGenerateImages,
    onImageUpload,
    onGenerateVideo,
    onExtendVideo,
    onUpdateScene,
    isApiKeySelected,
    setIsApiKeySelected
}) => {
    
    const selectAllRef = React.useRef<HTMLInputElement>(null);

    const isGeneratingAnyImage = useMemo(() => 
        storyboard.some(s => s.isGeneratingStartImage || s.isGeneratingEndImage),
    [storyboard]);

    React.useEffect(() => {
        if (selectAllRef.current) {
            if (selectedScenes.size > 0 && selectedScenes.size < storyboard.length) {
                selectAllRef.current.indeterminate = true;
            } else {
                selectAllRef.current.indeterminate = false;
            }
        }
    }, [selectedScenes, storyboard.length]);


    return (
        <section className="space-y-8">
            <div className="mb-8">
                <h2 className="text-3xl font-bold flex items-center gap-3 text-slate-100">
                    <span className="bg-cyan-500/10 p-2.5 rounded-lg border border-cyan-500/20">
                       <span className="text-xl font-black text-cyan-400">2</span>
                    </span>
                    Build Your Storyboard
                </h2>
                 <p className="text-slate-400 mt-2">Upload or generate frames for each scene, then animate them into video clips.</p>
            </div>

            {/* Bulk Action Header */}
            <div className="bg-slate-900/40 backdrop-blur-xl p-4 rounded-xl border border-slate-700/80 flex flex-col sm:flex-row items-center justify-between gap-4 sticky top-4 z-20">
                 <div className="flex items-center gap-3">
                    <input
                        ref={selectAllRef}
                        type="checkbox"
                        id="select-all"
                        className="h-5 w-5 rounded bg-slate-700 border-slate-600 text-cyan-500 focus:ring-cyan-600 cursor-pointer"
                        checked={selectedScenes.size === storyboard.length && storyboard.length > 0}
                        onChange={onToggleSelectAll}
                    />
                    <label htmlFor="select-all" className="font-semibold text-slate-200 text-sm cursor-pointer">
                        Select All Scenes
                    </label>
                 </div>
                 <button
                    onClick={onBulkGenerateImages}
                    disabled={selectedScenes.size === 0 || isGeneratingAnyImage}
                    className="w-full sm:w-auto bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-bold py-2.5 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-md shadow-cyan-500/20 hover:shadow-lg hover:shadow-cyan-500/30 disabled:shadow-none"
                 >
                    {isGeneratingAnyImage ? <LoadingSpinner /> : <ImageIcon className="w-5 h-5" />}
                    {isGeneratingAnyImage ? 'Generating...' : `Generate Frames for Selected (${selectedScenes.size})`}
                 </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {storyboard.map((scene, index) => (
                    <SceneCard
                        key={scene.id}
                        scene={scene}
                        sceneNumber={index + 1}
                        isSelected={selectedScenes.has(scene.id)}
                        onToggleSelection={onToggleSceneSelection}
                        onUpdateScene={onUpdateScene}
                        onImageUpload={onImageUpload}
                        onGenerateVideo={onGenerateVideo}
                        onExtendVideo={onExtendVideo}
                        isApiKeySelected={isApiKeySelected}
                        setIsApiKeySelected={setIsApiKeySelected}
                    />
                ))}
            </div>
        </section>
    );
};
