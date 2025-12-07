import React, { useRef } from 'react';
import type { GeneratedVideo } from '../types';
import { ScienceIcon } from './icons/ScienceIcon';
import { LibraryIcon } from './icons/LibraryIcon';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { ArrowCounterClockwiseIcon } from './icons/ArrowCounterClockwiseIcon';

interface VideoLogCardProps {
    video: GeneratedVideo;
}

const VideoLogCard: React.FC<VideoLogCardProps> = ({ video }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const audioRef = useRef<HTMLAudioElement>(null);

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
        <div className="bg-slate-800/60 backdrop-blur-sm p-3 rounded-2xl border border-slate-700/80 shadow-lg flex flex-col h-full">
            <div className="aspect-video w-full bg-slate-900/70 rounded-lg border border-slate-700 overflow-hidden mb-3 relative">
                <video 
                    ref={videoRef}
                    src={video.videoDataUrl} 
                    controls 
                    loop 
                    className="w-full h-full object-cover"
                    onPlay={syncPlayback}
                    onPause={syncPlayback}
                    onSeeking={syncTime}
                />
                {video.audioDataUrl && <audio ref={audioRef} src={video.audioDataUrl} loop />}
            </div>
            <div className="flex-grow mt-2">
                <h3 className="text-sm font-bold text-slate-100 truncate" title={`${video.topic} - Scene ${video.sceneNumber}`}>
                    {video.topic} - Scene {video.sceneNumber}
                </h3>
                <p className="text-xs text-slate-400">{video.grade} - {video.subject}</p>
            </div>
             <div className="mt-3 pt-2 border-t border-slate-700/50">
                <h4 className="text-[10px] font-semibold text-slate-300 mb-1.5">Standards:</h4>
                <div className="flex flex-wrap gap-1">
                    {video.associatedStandards.length > 0 ? video.associatedStandards.map(std => (
                        <span key={std} className="bg-slate-700 text-slate-300 text-[9px] font-mono px-1.5 py-0.5 rounded-full">{std}</span>
                    )) : (
                         <span className="text-slate-500 text-xs italic">None</span>
                    )}
                </div>
            </div>
        </div>
    );
};


interface SidebarProps {
    isOpen: boolean;
    onToggle: () => void;
    generatedVideos: GeneratedVideo[];
    onRestart: () => void;
    showRestart: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle, generatedVideos, onRestart, showRestart }) => {
    return (
        <>
            <div className={`fixed inset-y-0 left-0 z-30 w-80 lg:w-96 bg-slate-900/70 backdrop-blur-2xl border-r border-slate-800/80 shadow-2xl transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex flex-col h-full">
                     <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-slate-800/50 rounded-lg border border-slate-700 shadow-md">
                               <ScienceIcon className="w-6 h-6 text-cyan-400" />
                            </div>
                            <h2 className="text-xl font-bold text-slate-100">EduVid</h2>
                        </div>
                        <button onClick={onToggle} className="p-1 rounded-md hover:bg-slate-700/50" aria-label="Close sidebar">
                            <ChevronLeftIcon className="w-6 h-6" />
                        </button>
                    </div>

                    <div className="flex-grow p-4 space-y-6 overflow-y-auto sidebar">
                         <div>
                            <h3 className="text-lg font-bold flex items-center gap-2 text-slate-200 mb-4">
                               <LibraryIcon className="w-5 h-5 text-cyan-400" />
                                Video Library
                            </h3>
                            <div className="space-y-4">
                                {generatedVideos.length > 0 ? (
                                    generatedVideos.map(video => (
                                        <VideoLogCard key={video.id} video={video} />
                                    ))
                                ) : (
                                    <div className="text-center text-slate-500 py-10 border-2 border-dashed border-slate-700 rounded-xl">
                                        <p className="text-sm font-semibold">No videos generated yet.</p>
                                        <p className="text-xs mt-1">Your created videos will appear here.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    
                    {showRestart && (
                        <div className="p-4 border-t border-slate-800/80">
                             <button 
                                onClick={onRestart}
                                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-semibold text-slate-300 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700/80 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                aria-label="Start Over"
                             >
                                <ArrowCounterClockwiseIcon className="w-4 h-4" />
                                Start Over
                             </button>
                        </div>
                    )}
                </div>
            </div>
             {!isOpen && (
                 <button 
                    onClick={onToggle} 
                    className="fixed top-4 left-4 z-40 p-2 bg-slate-800/80 backdrop-blur-md rounded-full border border-slate-700 shadow-lg hover:bg-slate-700/90 transition-colors"
                    aria-label="Open sidebar"
                 >
                    <LibraryIcon className="w-6 h-6 text-slate-200" />
                </button>
            )}
        </>
    );
};