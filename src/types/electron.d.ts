// Type definitions for Electron API exposed via preload script

interface ElectronAPI {
  // Display management
  getDisplays: () => Promise<Array<{
    id: number;
    bounds: { x: number; y: number; width: number; height: number };
    workArea: { x: number; y: number; width: number; height: number };
  }>>;
  
  // Video control
  playVideoOnScreen2: (videoId: string) => void;
  closeVideoWindow: () => void;
  pauseVideo: () => void;
  resumeVideo: () => void;
  seekVideo: (seconds: number) => void;
  setVolume: (volume: number) => void;
  getVideoTime: () => Promise<number>;
  getVideoDuration: () => Promise<number>;
  
  // Events
  onVideoEnded: (callback: () => void) => void;
  videoEnded: () => void;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

export {};

