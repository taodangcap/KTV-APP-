const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Display management
  getDisplays: () => ipcRenderer.invoke('get-displays'),
  
  // Video control
  playVideoOnScreen2: (videoId) => ipcRenderer.send('play-video-on-screen2', videoId),
  closeVideoWindow: () => ipcRenderer.send('close-video-window'),
  pauseVideo: () => ipcRenderer.send('pause-video'),
  resumeVideo: () => ipcRenderer.send('resume-video'),
  seekVideo: (seconds) => ipcRenderer.send('seek-video', seconds),
  setVolume: (volume) => ipcRenderer.send('set-volume', volume),
  getVideoTime: () => ipcRenderer.invoke('get-video-time'),
  getVideoDuration: () => ipcRenderer.invoke('get-video-duration'),
  
  // Events
  onVideoEnded: (callback) => {
    ipcRenderer.on('video-ended', () => callback());
  },
  
  videoEnded: () => ipcRenderer.send('video-ended'),
});

