export interface VideoGenerationState {
    isLoading: boolean;
    statusMessage: string;
    progress: number;
}

export interface Scene {
  id: string;
  script: string;
  customScript?: string; // User-provided custom narration script
  sceneContext?: string; // User-provided context/instructions for this specific scene
  startDescription: string;
  customStartDescription?: string; // User-provided custom start description
  endDescription: string;
  customEndDescription?: string; // User-provided custom end description
  startImageB64?: string;
  endImageB64?: string;
  videoDataUrl?: string;
  audioDataUrl?: string;
  videoObject?: any; // To store the Veo video object for extensions
  extensionCount: number;
  isGeneratingStartImage: boolean;
  isGeneratingEndImage: boolean;
  videoGenerationState: VideoGenerationState;
  isEditing?: boolean; // Track if user is editing this scene
}

export interface GeneratedVideo {
  id: string;
  videoDataUrl: string;
  audioDataUrl?: string;
  grade: string;
  subject: string;
  topic: string;
  sceneNumber: number;
  associatedStandards: string[];
}

// Assignment types for calendar feature
export interface Assignment {
  id: string;
  title: string;
  dueDate: Date;
  subject: string; // e.g., "7th_science", "7th_civics"
  lessonCode: string; // e.g., "1.A", "2.B"
  objectives: string[];
  standardCodes: string[];
  description?: string;
  completed?: boolean;
  assignedDate?: Date;
}

export interface CalendarDay {
  date: Date;
  assignments: Assignment[];
  isCurrentMonth: boolean;
  isToday: boolean;
}

// Augment the Window interface to include aistudio for TypeScript
declare global {
    interface AIStudio {
        hasSelectedApiKey: () => Promise<boolean>;
        openSelectKey: () => Promise<void>;
    }

    interface Window {
        aistudio?: AIStudio;
    }
}