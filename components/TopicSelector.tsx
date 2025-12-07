import React, { useState, useMemo, useEffect } from 'react';
import { LESSON_DATA, VISUAL_STYLES } from '../constants';
import { TOPIC_MAPPINGS } from '../topicMappings';
import { BookOpenIcon } from './icons/BookOpenIcon';
import { LoadingSpinner } from './LoadingSpinner';
import { ScienceIcon } from './icons/ScienceIcon';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';
import { VIDEO_PROVIDER_INFO, type VideoProvider } from '../services/videoProviders';
import { IMAGE_PROVIDER_INFO, type ImageProvider } from '../services/imageProviders';

interface LessonPlannerProps {
    onGenerateStoryboard: (grade: string, subject: string, topic: string, context: string, style: string, objectives: string[], duration: string, character: string, standardCodes: string[], sceneDuration: number) => void;
    isLoading: boolean;
}

interface MicroLesson {
    standard: string;
    title: string;
    objectives: string[];
}

const inputStyle = "w-full bg-slate-800/60 backdrop-blur-sm border border-slate-700 rounded-lg p-2.5 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-colors placeholder:text-slate-500 shadow-inner";
const labelStyle = "block text-sm font-semibold text-slate-300 mb-1.5";

const formatSecondsToMinutes = (totalSeconds: number): string => {
    if (totalSeconds < 60) return `${totalSeconds} sec`;
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    if (seconds === 0) return `${minutes} min`;
    return `${minutes} min ${seconds} sec`;
};

const formatSecondsForPrompt = (totalSeconds: number): string => {
    if (totalSeconds < 60) return `${totalSeconds} seconds`;
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    if (seconds === 0) return `${minutes} minute${minutes > 1 ? 's' : ''}`;
    return `${minutes} minute${minutes > 1 ? 's' : ''} and ${seconds} seconds`;
}

const TopicCard: React.FC<{ topic: string, isSelected: boolean, onClick: () => void }> = ({ topic, isSelected, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        className={`flex-shrink-0 w-48 h-28 p-4 rounded-xl border-2 text-left transition-all duration-300 transform hover:-translate-y-1 ${
            isSelected 
                ? 'bg-cyan-500/20 border-cyan-400 shadow-lg shadow-cyan-500/20' 
                : 'bg-slate-800/70 border-slate-700 hover:border-cyan-500/50'
        }`}
    >
        <BookOpenIcon className={`w-6 h-6 mb-2 ${isSelected ? 'text-cyan-300' : 'text-slate-400'}`} />
        <h4 className="font-bold text-slate-100">{topic}</h4>
    </button>
);

const MicroLessonCard: React.FC<{ lesson: MicroLesson, isSelected: boolean, onClick: () => void }> = ({ lesson, isSelected, onClick }) => (
     <button
        type="button"
        onClick={onClick}
        className={`p-4 rounded-xl border text-left transition-all duration-200 h-full flex flex-col justify-between group transform hover:-translate-y-1 ${
            isSelected
                ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-lg shadow-cyan-500/20 ring-2 ring-cyan-400'
                : 'bg-slate-800/70 border-slate-700 hover:bg-slate-700/60 hover:border-slate-500'
        }`}
    >
        <div className="font-bold text-sm text-slate-100">{lesson.title}</div>
        <div className={`text-xs font-mono mt-2 transition-colors ${isSelected ? 'text-cyan-300' : 'text-cyan-400/80 group-hover:text-cyan-300'}`}>{lesson.standard}</div>
    </button>
)

export const TopicSelector: React.FC<LessonPlannerProps> = ({ onGenerateStoryboard, isLoading }) => {
    const [grade, setGrade] = useState(Object.keys(LESSON_DATA)[0]);
    const [subject, setSubject] = useState(Object.keys(LESSON_DATA[grade])[0]);
    const [topic, setTopic] = useState(LESSON_DATA[grade][subject].topics[0]);
    const [context, setContext] = useState('');
    const [style, setStyle] = useState(VISUAL_STYLES[0]);
    const [durationInSeconds, setDurationInSeconds] = useState(30);
    const [character, setCharacter] = useState('');
    const [videoProvider, setVideoProvider] = useState<VideoProvider>(() => {
        const stored = localStorage.getItem('eduVid-videoProvider');
        return (stored as VideoProvider) || (process.env.VIDEO_PROVIDER as VideoProvider) || 'sora';
    });
    const [imageProvider, setImageProvider] = useState<ImageProvider>(() => {
        const stored = localStorage.getItem('eduVid-imageProvider');
        return (stored as ImageProvider) || (process.env.IMAGE_PROVIDER as ImageProvider) || 'imagen';
    });

    // Persist provider selections to localStorage
    useEffect(() => {
        localStorage.setItem('eduVid-videoProvider', videoProvider);
    }, [videoProvider]);

    useEffect(() => {
        localStorage.setItem('eduVid-imageProvider', imageProvider);
    }, [imageProvider]);

    // Provider-aware video settings (read from localStorage on mount)
    const [sceneDuration, setSceneDuration] = useState<number>(() => {
        const stored = localStorage.getItem('eduVid-sceneDuration');
        return stored ? Number(stored) : 20; // Default to 20 seconds for full narration
    });
    const [resolution, setResolution] = useState<'720p' | '1080p'>(() => {
        const stored = localStorage.getItem('eduVid-resolution');
        return (stored as '720p' | '1080p') || '720p';
    });
    const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>(() => {
        const stored = localStorage.getItem('eduVid-aspectRatio');
        return (stored as '16:9' | '9:16') || '16:9';
    });

    // Persist video settings to localStorage
    useEffect(() => {
        localStorage.setItem('eduVid-sceneDuration', String(sceneDuration));
        localStorage.setItem('eduVid-resolution', resolution);
        localStorage.setItem('eduVid-aspectRatio', aspectRatio);
    }, [sceneDuration, resolution, aspectRatio]);

    const [standardsData, setStandardsData] = useState<any>(null);
    const [microLessons, setMicroLessons] = useState<MicroLesson[]>([]);
    const [selectedMicroLesson, setSelectedMicroLesson] = useState<string | null>(null);
    const [availableObjectives, setAvailableObjectives] = useState<string[]>([]);
    const [selectedObjective, setSelectedObjective] = useState<string | null>(null);
    const [isFetchingStandards, setIsFetchingStandards] = useState(false);

    const subjects = useMemo(() => Object.keys(LESSON_DATA[grade] || {}), [grade]);
    const topics = useMemo(() => (LESSON_DATA[grade]?.[subject]?.topics) || [], [grade, subject]);
    
    useEffect(() => {
        const subjectInfo = LESSON_DATA[grade]?.[subject];
        if (subjectInfo?.file) {
            setIsFetchingStandards(true);
            setStandardsData(null);
            setMicroLessons([]);
            setSelectedMicroLesson(null);
            setAvailableObjectives([]);
            setSelectedObjective(null);
            fetch(`/FL_standard_json/${subjectInfo.file}`)
                .then(res => {
                    if (!res.ok) throw new Error(`Failed to load ${subjectInfo.file}`);
                    return res.json();
                })
                .then(data => {
                    const key = Object.keys(data)[0];
                    setStandardsData(data[key]);
                })
                .catch(err => {
                    console.error("Error fetching standards data:", err);
                    setStandardsData(null);
                })
                .finally(() => {
                    setIsFetchingStandards(false);
                });
        }
    }, [grade, subject]);

    useEffect(() => {
        if (standardsData && topic) {
            const mapping = TOPIC_MAPPINGS[grade]?.[subject]?.[topic];
            if (mapping) {
                const lessonsByStandard: { [key: string]: { objectives: Set<string>; title: string; } } = {};
                
                mapping.forEach(key => {
                    const standardEntry = standardsData[key];
                    if (standardEntry && standardEntry.standards) {
                        const standardCode = standardEntry.standards;
                        if (!lessonsByStandard[standardCode]) {
                            lessonsByStandard[standardCode] = { 
                                objectives: new Set(),
                                title: standardEntry.objectives[0]?.split(' (')[0] || standardCode, // Use first objective as title
                            };
                        }
                        standardEntry.objectives.forEach((obj: string) => lessonsByStandard[standardCode].objectives.add(obj));
                    }
                });

                const formattedLessons = Object.entries(lessonsByStandard).map(([standard, data]) => ({
                    standard,
                    title: data.title,
                    objectives: Array.from(data.objectives)
                }));
                
                setMicroLessons(formattedLessons);
            } else {
                 setMicroLessons([]);
            }
        } else {
            setMicroLessons([]);
        }
        setSelectedMicroLesson(null);
        setAvailableObjectives([]);
        setSelectedObjective(null);
    }, [topic, standardsData, grade, subject]);


    const handleGradeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newGrade = e.target.value;
        setGrade(newGrade);
        const newSubjects = Object.keys(LESSON_DATA[newGrade]);
        const newSubject = newSubjects[0];
        setSubject(newSubject);
        setTopic(LESSON_DATA[newGrade][newSubject].topics[0]);
    };
    
    const handleSubjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newSubject = e.target.value;
        setSubject(newSubject);
        setTopic(LESSON_DATA[grade][newSubject].topics[0]);
    };

    const handleMicroLessonSelect = (standardCode: string) => {
        setSelectedMicroLesson(standardCode);
        const lesson = microLessons.find(l => l.standard === standardCode);
        if (lesson) {
            setAvailableObjectives(lesson.objectives);
            setSelectedObjective(null); // Reset objective selection when changing lesson
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedObjective) return;

        const lesson = microLessons.find(l => l.standard === selectedMicroLesson);
        if (!lesson) return;

        const lessonTitle = `${topic}: ${lesson.title}`;
        const durationForPrompt = formatSecondsForPrompt(durationInSeconds);
        const standardCodes = [lesson.standard];
        // Pass only the single selected objective
        onGenerateStoryboard(grade, subject, lessonTitle, context, style, [selectedObjective], durationForPrompt, character, standardCodes, sceneDuration);
    };

    return (
        <section className="bg-slate-900/40 backdrop-blur-xl p-6 md:p-8 rounded-2xl border border-slate-700/80 shadow-2xl">
            <div className="mb-8">
                <h2 className="text-3xl font-bold flex items-center gap-3 text-slate-100">
                     <span className="bg-cyan-500/10 p-2.5 rounded-lg border border-cyan-500/20">
                        <span className="text-xl font-black text-cyan-400">1</span>
                    </span>
                    Plan Your Lesson
                </h2>
                <p className="text-slate-400 mt-2">Define the topic, style, and length of your educational video.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="grade-select" className={labelStyle}>Grade Level</label>
                        <select id="grade-select" value={grade} onChange={handleGradeChange} className={inputStyle}>
                            {Object.keys(LESSON_DATA).map(g => <option key={g} value={g}>{g}</option>)}
                        </select>
                    </div>
                     <div>
                        <label htmlFor="subject-select" className={labelStyle}>Subject</label>
                        <select id="subject-select" value={subject} onChange={handleSubjectChange} className={inputStyle}>
                            {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                </div>

                {topics.length > 0 && (
                    <div className="space-y-3">
                        <label className={labelStyle}>Core Topic</label>
                        <div className="relative">
                           <div className="flex space-x-4 overflow-x-auto pb-4 -mx-6 px-6">
                            {topics.map(t => <TopicCard key={t} topic={t} isSelected={t === topic} onClick={() => setTopic(t)} />)}
                           </div>
                        </div>
                    </div>
                )}
                
                {isFetchingStandards && <div className="text-slate-400 text-sm flex items-center justify-center gap-2 py-4"><LoadingSpinner /><p>Loading learning objectives...</p></div>}

                {microLessons.length > 0 && (
                    <div className="pt-6 border-t border-slate-700/60">
                        <h3 className="text-md font-semibold text-slate-200 mb-3">Choose a Lesson Focus:</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {microLessons.map(lesson => (
                                <MicroLessonCard
                                    key={lesson.standard}
                                    lesson={lesson}
                                    isSelected={selectedMicroLesson === lesson.standard}
                                    onClick={() => handleMicroLessonSelect(lesson.standard)}
                                />
                            ))}
                        </div>
                    </div>
                )}
                

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-700/60">
                    <div>
                        <label htmlFor="style-select" className={labelStyle}>Visual Style</label>
                        <select id="style-select" value={style} onChange={e => setStyle(e.target.value)} className={inputStyle}>
                            {VISUAL_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="image-provider-select" className={labelStyle}>Image Generation Model</label>
                        <select
                            id="image-provider-select"
                            value={imageProvider}
                            onChange={e => setImageProvider(e.target.value as ImageProvider)}
                            className={inputStyle}
                        >
                            {Object.entries(IMAGE_PROVIDER_INFO).map(([key, info]) => (
                                <option key={key} value={key}>
                                    {info.name}
                                </option>
                            ))}
                        </select>
                        <p className="text-xs text-slate-400 mt-2">
                            {IMAGE_PROVIDER_INFO[imageProvider].description}
                        </p>
                    </div>
                    <div>
                        <label htmlFor="provider-select" className={labelStyle}>Video Generation Model</label>
                        <select
                            id="provider-select"
                            value={videoProvider}
                            onChange={e => setVideoProvider(e.target.value as VideoProvider)}
                            className={inputStyle}
                        >
                            {Object.entries(VIDEO_PROVIDER_INFO).map(([key, info]) => (
                                <option key={key} value={key}>
                                    {info.name} ({info.maxDuration}s max)
                                </option>
                            ))}
                        </select>
                        <p className="text-xs text-slate-400 mt-2">
                            {VIDEO_PROVIDER_INFO[videoProvider].description}
                        </p>
                        <p className="text-xs text-cyan-400/80 mt-1 font-mono">
                            {VIDEO_PROVIDER_INFO[videoProvider].quotaLimit}
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label htmlFor="scene-duration-select" className={labelStyle}>Scene Duration</label>
                        <select
                            id="scene-duration-select"
                            value={sceneDuration}
                            onChange={e => setSceneDuration(Number(e.target.value))}
                            className={inputStyle}
                        >
                            {VIDEO_PROVIDER_INFO[videoProvider].supportedDurations.map(dur => (
                                <option key={dur} value={dur}>{dur} seconds</option>
                            ))}
                        </select>
                        <p className="text-xs text-slate-400 mt-2">
                            Duration of each video scene
                        </p>
                    </div>
                    <div>
                        <label htmlFor="resolution-select" className={labelStyle}>Video Resolution</label>
                        <select
                            id="resolution-select"
                            value={resolution}
                            onChange={e => setResolution(e.target.value as '720p' | '1080p')}
                            className={inputStyle}
                        >
                            {VIDEO_PROVIDER_INFO[videoProvider].supportedResolutions.map(res => (
                                <option key={res} value={res}>{res}</option>
                            ))}
                        </select>
                        <p className="text-xs text-slate-400 mt-2">
                            Higher resolution = better quality
                        </p>
                    </div>
                    <div>
                        <label htmlFor="aspect-ratio-select" className={labelStyle}>Aspect Ratio</label>
                        <select
                            id="aspect-ratio-select"
                            value={aspectRatio}
                            onChange={e => setAspectRatio(e.target.value as '16:9' | '9:16')}
                            className={inputStyle}
                        >
                            {VIDEO_PROVIDER_INFO[videoProvider].supportedAspectRatios.map(ar => (
                                <option key={ar} value={ar}>{ar} {ar === '16:9' ? '(Landscape)' : '(Portrait)'}</option>
                            ))}
                        </select>
                        <p className="text-xs text-slate-400 mt-2">
                            {aspectRatio === '16:9' ? 'Wide/Desktop' : 'Vertical/Mobile'}
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6">
                    <div>
                         <label htmlFor="duration-slider" className={labelStyle}>
                            Total Video Duration: <span className="font-bold text-slate-100">{formatSecondsToMinutes(durationInSeconds)}</span>
                        </label>
                        <input
                            id="duration-slider"
                            type="range"
                            min="30"
                            max="900"
                            step="15"
                            value={durationInSeconds}
                            onChange={e => setDurationInSeconds(Number(e.target.value))}
                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                        />
                        {durationInSeconds > 300 && (
                            <p className="text-xs text-amber-400 mt-2 font-medium">
                                Note: Videos over 5 minutes may take a significant amount of time to generate all scenes.
                            </p>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="character-input" className={labelStyle}>
                            Consistent Character <span className="text-slate-400 font-normal">(Optional)</span>
                        </label>
                        <textarea 
                            id="character-input"
                            value={character}
                            onChange={e => setCharacter(e.target.value)}
                            rows={3}
                            placeholder="e.g., 'A curious, friendly robot with a blue metallic body and one large, expressive eye.'"
                            className={inputStyle}
                        />
                    </div>
                    <div>
                        <label htmlFor="context-input" className={labelStyle}>
                            Additional Context <span className="text-slate-400 font-normal">(Optional)</span>
                        </label>
                        <textarea 
                            id="context-input"
                            value={context}
                            onChange={e => setContext(e.target.value)}
                            rows={3}
                            placeholder="e.g., focus on the role of mitochondria, mention ATP, keep it simple..."
                            className={inputStyle}
                        />
                    </div>
                </div>
                 
                 {selectedMicroLesson && availableObjectives.length > 0 && (
                    <div className="pt-6 border-t border-slate-700/60">
                        <h4 className="text-md font-semibold text-slate-200 mb-3">Choose ONE Learning Objective (3-5 min video focus):</h4>
                        <div className="grid grid-cols-1 gap-3">
                            {availableObjectives.map((obj, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    onClick={() => setSelectedObjective(obj)}
                                    className={`text-left p-4 rounded-lg border transition-all duration-200 ${
                                        selectedObjective === obj
                                            ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-lg shadow-cyan-500/20'
                                            : 'bg-slate-800/70 border-slate-700 hover:bg-slate-700/60 hover:border-slate-500 text-slate-300'
                                    }`}
                                >
                                    <span className="text-sm leading-relaxed">{obj}</span>
                                </button>
                            ))}
                        </div>
                        {selectedObjective && (
                            <div className="mt-4 bg-slate-900/50 p-4 rounded-lg border border-cyan-500/30">
                                <p className="text-xs text-cyan-400 font-semibold mb-1">Selected Focus:</p>
                                <p className="text-sm text-slate-200">{selectedObjective}</p>
                            </div>
                        )}
                    </div>
                 )}

                 <div className="pt-6 border-t border-slate-700/60">
                    <button
                        type="submit"
                        disabled={isLoading || !selectedObjective}
                        className="w-full sm:w-auto bg-gradient-to-r from-cyan-500 to-teal-500 hover:opacity-90 disabled:from-slate-600 disabled:to-slate-700 disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-lg transition-all duration-300 flex items-center justify-center gap-3 text-lg shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/30 disabled:shadow-none"
                    >
                        {isLoading ? <LoadingSpinner /> : null}
                        {isLoading ? 'Generating...' : (!selectedObjective ? 'Select a Learning Objective' : 'Generate Storyboard')}
                    </button>
                 </div>
            </form>
        </section>
    );
};