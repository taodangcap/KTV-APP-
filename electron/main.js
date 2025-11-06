const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('path');
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

let mainWindow;
let videoWindow = null;

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#000000',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    icon: path.join(__dirname, '../build/icon.png'),
    titleBarStyle: 'default',
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    // Chỉ mở DevTools khi cần debug, comment dòng này để tắt
    // mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createVideoWindow(videoId) {
  // Đóng cửa sổ video cũ nếu có
  if (videoWindow) {
    videoWindow.close();
  }

  const displays = screen.getAllDisplays();
  const secondaryDisplay = displays.length > 1 ? displays[1] : displays[0];

  videoWindow = new BrowserWindow({
    width: secondaryDisplay.bounds.width,
    height: secondaryDisplay.bounds.height,
    x: secondaryDisplay.bounds.x,
    y: secondaryDisplay.bounds.y,
    fullscreen: true,
    frame: false,
    backgroundColor: '#000000',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: false,
      allowRunningInsecureContent: true,
      plugins: true,
    },
    alwaysOnTop: false,
  });

  // Tải trực tiếp YouTube page thay vì embed
  // Sử dụng watch URL với autoplay, fullscreen và chất lượng 1080p
  const youtubeUrl = `https://www.youtube.com/watch?v=${videoId}&autoplay=1`;
  
  videoWindow.loadURL(youtubeUrl);
  
  // Set chất lượng video mặc định là 1080p sau khi load
  videoWindow.webContents.once('did-finish-load', () => {
    // Đợi YouTube player load xong
    setTimeout(() => {
      videoWindow.webContents.executeJavaScript(`
        (function() {
          // Set chất lượng video
          function setQuality1080p() {
            const player = document.querySelector('#movie_player');
            if (player && player.getAvailableQualityLevels) {
              const qualities = player.getAvailableQualityLevels();
              if (qualities.includes('hd1080') || qualities.includes('1080p')) {
                player.setPlaybackQuality('hd1080');
                console.log('Quality set to 1080p');
                return true;
              }
            }
            
            // Fallback: click vào settings và chọn 1080p
            const settingsButton = document.querySelector('.ytp-settings-button');
            if (settingsButton) {
              settingsButton.click();
              setTimeout(() => {
                const qualityMenu = document.querySelector('.ytp-panel-menu');
                if (qualityMenu) {
                  const qualityItems = qualityMenu.querySelectorAll('.ytp-menuitem');
                  qualityItems.forEach(item => {
                    const label = item.querySelector('.ytp-menuitem-label');
                    if (label && label.textContent.includes('1080')) {
                      item.click();
                      // Đóng settings
                      setTimeout(() => {
                        const closeButton = document.querySelector('.ytp-panel-close');
                        if (closeButton) closeButton.click();
                      }, 500);
                    }
                  });
                }
              }, 500);
            }
            
            return false;
          }
          
          // Thử set quality ngay
          setQuality1080p();
          
          // Thử lại sau khi video load
          const video = document.querySelector('video');
          if (video) {
            video.addEventListener('loadedmetadata', () => {
              setTimeout(setQuality1080p, 1000);
            });
          }
          
          // Kiểm tra định kỳ để đảm bảo quality được set
          let qualityCheckCount = 0;
          const qualityInterval = setInterval(() => {
            if (setQuality1080p() || qualityCheckCount > 10) {
              clearInterval(qualityInterval);
            }
            qualityCheckCount++;
          }, 2000);
          
          // Lưu interval reference để clear khi cần
          window.qualityInterval = qualityInterval;
        })();
      `);
    }, 3000);
  });
  
  // Set volume mặc định khi video window mở
  videoWindow.webContents.once('did-finish-load', () => {
    // Load volume từ localStorage và set cho video
    setTimeout(() => {
      videoWindow.webContents.executeJavaScript(`
        (function() {
          const savedVolume = localStorage.getItem('karaoke-volume');
          let volume = 100;
          if (savedVolume) {
            volume = parseInt(savedVolume);
            if (isNaN(volume) || volume < 0 || volume > 100) {
              volume = 100;
            }
          }
          
          // Set volume cho video khi load
          const video = document.querySelector('video');
          if (video) {
            video.volume = volume / 100;
          }
          
          // Lắng nghe khi video element được tạo
          const observer = new MutationObserver(() => {
            const video = document.querySelector('video');
            if (video && video.volume !== volume / 100) {
              video.volume = volume / 100;
            }
          });
          
          observer.observe(document.body, {
            childList: true,
            subtree: true
          });
        })();
      `);
    }, 1000);
  });

  // Inject script để chặn quảng cáo và tối ưu UI
  videoWindow.webContents.once('did-finish-load', () => {
    videoWindow.webContents.executeJavaScript(`
      (function() {
        // CSS để ẩn ads và UI không cần thiết
        const style = document.createElement('style');
        style.textContent = \`
          /* Chặn banner ads */
          ytd-ad-slot-renderer,
          ytd-ad-slot-renderer *,
          .ytp-ad-module,
          .ytp-ad-overlay-container,
          .ytp-ad-overlay-slot,
          .ytp-ad-text,
          .ytp-ad-skip-button-container,
          .ytp-ad-overlay-close-button,
          .ad-showing,
          .ad-interrupting,
          .ytp-ad-overlay,
          .ytp-ad-text,
          .ytp-ad-message-container,
          .ytp-ad-overlay-container,
          .ytp-ad-module,
          .ytp-ad-module__container,
          .ytp-ad-module__video-content,
          .ytp-ad-overlay-image,
          .ytp-ad-overlay-ad-info,
          /* Chặn sidebar ads */
          ytd-promoted-sparkles-web-renderer,
          ytd-display-ad-renderer,
          ytd-compact-promoted-video-renderer,
          /* Ẩn UI không cần thiết */
          ytd-watch-flexy[flexy] #comments,
          ytd-watch-flexy[flexy] #secondary,
          ytd-watch-flexy[flexy] #related {
            display: none !important;
            visibility: hidden !important;
            opacity: 0 !important;
            height: 0 !important;
            width: 0 !important;
            overflow: hidden !important;
          }
          ytd-watch-flexy[flexy] #primary {
            width: 100% !important;
          }
        \`;
        document.head.appendChild(style);

        // Function để skip ads
        function skipAds() {
          // Skip button
          const skipButton = document.querySelector('.ytp-ad-skip-button, .ytp-ad-skip-button-modern, .ytp-ad-skip-button-container button');
          if (skipButton && skipButton.offsetParent !== null) {
            skipButton.click();
            console.log('Ads skipped');
            return true;
          }

          // Skip overlay ads
          const skipOverlay = document.querySelector('.ytp-ad-overlay-close-button, .ytp-ad-overlay-close-container button');
          if (skipOverlay && skipOverlay.offsetParent !== null) {
            skipOverlay.click();
            console.log('Overlay ads skipped');
            return true;
          }

          // Nếu đang phát quảng cáo, skip đến hết
          const video = document.querySelector('video');
          if (video) {
            const adIndicator = document.querySelector('.ad-showing, .ad-interrupting, .ytp-ad-module');
            if (adIndicator) {
              // Tìm video player và skip
              const player = document.querySelector('#movie_player');
              if (player) {
                // Thử skip bằng cách seek đến cuối
                if (video.duration > 0 && video.currentTime < video.duration - 1) {
                  video.currentTime = video.duration - 0.5;
                }
              }
            }
          }

          return false;
        }

        // Function để chặn ads khi load
        function blockAds() {
          // Remove ad containers
          const adContainers = document.querySelectorAll('ytd-ad-slot-renderer, .ytp-ad-module, .ytp-ad-overlay-container');
          adContainers.forEach(ad => {
            ad.remove();
          });

          // Remove ad scripts
          const scripts = document.querySelectorAll('script[src*="ads"], script[src*="advertising"]');
          scripts.forEach(script => {
            script.remove();
          });
        }

        // Kiểm tra và skip ads định kỳ
        function checkAndSkipAds() {
          skipAds();
          blockAds();
        }

        // Chạy ngay lập tức
        checkAndSkipAds();

        // Chạy sau khi YouTube load xong
        setTimeout(() => {
          checkAndSkipAds();
          
          // Tự động fullscreen
          const video = document.querySelector('video');
          if (video) {
            video.requestFullscreen().catch(() => {
              // Fallback nếu không được
            });
          }
        }, 1000);

        // Chạy định kỳ để chặn ads mới
        const adCheckInterval = setInterval(checkAndSkipAds, 500);
        window.adCheckInterval = adCheckInterval;

        // Lắng nghe sự kiện video để skip ads
        const video = document.querySelector('video');
        if (video) {
          video.addEventListener('timeupdate', () => {
            skipAds();
          });

          video.addEventListener('play', () => {
            skipAds();
          });
        }

        // MutationObserver để phát hiện ads mới
        const observer = new MutationObserver((mutations) => {
          mutations.forEach(() => {
            checkAndSkipAds();
          });
        });

        observer.observe(document.body, {
          childList: true,
          subtree: true
        });

        console.log('Ad blocker activated');
      })();
    `);
  });

  // Inject script trước khi load để chặn ads sớm hơn
  videoWindow.webContents.on('did-start-loading', () => {
    videoWindow.webContents.executeJavaScript(`
      (function() {
        // Block ads scripts before they load
        const originalCreateElement = document.createElement;
        document.createElement = function(tag) {
          const element = originalCreateElement.call(document, tag);
          if (tag === 'script') {
            const originalSetAttribute = element.setAttribute;
            element.setAttribute = function(name, value) {
              if (name === 'src' && (value.includes('ads') || value.includes('advertising'))) {
                console.log('Blocked ad script:', value);
                return;
              }
              return originalSetAttribute.call(this, name, value);
            };
          }
          return element;
        };
      })();
    `);
  });

  // Lưu các interval để clear khi đóng window
  let videoEndCheckInterval = null;

  videoWindow.on('closed', () => {
    // Clear tất cả intervals
    if (videoEndCheckInterval) {
      clearInterval(videoEndCheckInterval);
      videoEndCheckInterval = null;
    }
    videoWindow = null;
  });

  // Cho phép đóng cửa sổ bằng ESC
  videoWindow.webContents.on('before-input-event', (event, input) => {
    if (input.key === 'Escape') {
      videoWindow.close();
    }
  });

  // Lắng nghe khi video kết thúc
  videoWindow.webContents.on('did-finish-load', () => {
    // Kiểm tra video kết thúc định kỳ
    videoEndCheckInterval = setInterval(() => {
      if (videoWindow && !videoWindow.isDestroyed()) {
        videoWindow.webContents.executeJavaScript(`
          (function() {
            const video = document.querySelector('video');
            if (video && video.ended) {
              // Video đã kết thúc
              if (window.electronAPI && typeof window.electronAPI.videoEnded === 'function') {
                window.electronAPI.videoEnded();
              }
            }
          })();
        `).catch(() => {});
      } else {
        if (videoEndCheckInterval) {
          clearInterval(videoEndCheckInterval);
          videoEndCheckInterval = null;
        }
      }
    }, 1000);
  });
}

// IPC Handlers - Đăng ký trước khi app ready
ipcMain.handle('get-displays', () => {
  return screen.getAllDisplays().map(display => ({
    id: display.id,
    bounds: display.bounds,
    workArea: display.workArea,
  }));
});

ipcMain.on('play-video-on-screen2', (event, videoId) => {
  createVideoWindow(videoId);
});

ipcMain.on('close-video-window', () => {
  if (videoWindow) {
    videoWindow.close();
  }
});

ipcMain.on('pause-video', () => {
  if (videoWindow) {
    videoWindow.webContents.executeJavaScript(`
      const video = document.querySelector('video');
      if (video) {
        video.pause();
      }
    `);
  }
});

ipcMain.on('resume-video', () => {
  if (videoWindow) {
    videoWindow.webContents.executeJavaScript(`
      const video = document.querySelector('video');
      if (video) {
        video.play();
      }
    `);
  }
});

ipcMain.on('seek-video', (event, seconds) => {
  if (videoWindow && !videoWindow.isDestroyed()) {
    // Dùng executeJavaScript với callback để đảm bảo lệnh được thực thi
    videoWindow.webContents.executeJavaScript(`
      (function() {
        const video = document.querySelector('video');
        if (video) {
          video.currentTime = ${seconds};
          return true;
        }
        return false;
      })();
    `).catch(err => {
      console.error('Seek error:', err);
    });
  }
});

ipcMain.on('set-volume', (event, volume) => {
  if (videoWindow && !videoWindow.isDestroyed()) {
    videoWindow.webContents.executeJavaScript(`
      (function() {
        const video = document.querySelector('video');
        if (video) {
          video.volume = ${volume / 100};
          return true;
        }
        return false;
      })();
    `).catch(err => {
      console.error('Volume error:', err);
    });
  }
});

ipcMain.handle('get-video-time', async () => {
  if (videoWindow) {
    try {
      const time = await videoWindow.webContents.executeJavaScript(`
        (function() {
          const video = document.querySelector('video');
          return video ? video.currentTime : 0;
        })()
      `);
      return time || 0;
    } catch (e) {
      return 0;
    }
  }
  return 0;
});

ipcMain.handle('get-video-duration', async () => {
  if (videoWindow) {
    try {
      const duration = await videoWindow.webContents.executeJavaScript(`
        (function() {
          const video = document.querySelector('video');
          return video ? video.duration : 0;
        })()
      `);
      return duration || 0;
    } catch (e) {
      return 0;
    }
  }
  return 0;
});

ipcMain.on('video-ended', () => {
  if (mainWindow) {
    mainWindow.webContents.send('video-ended');
  }
});

app.whenReady().then(() => {
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

