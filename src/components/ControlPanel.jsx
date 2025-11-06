import { useState, useEffect, useRef } from 'react'

export default function ControlPanel({
  currentVideo,
  isPlaying,
  isVideoWindowOpen,
  onPlay,
  onPause,
  onResume,
  onNext,
  onPrevious,
  onCloseVideo,
  canGoNext,
  canGoPrevious,
  onSeek,
}) {
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(100)
  const intervalRef = useRef(null)

  // Load volume from localStorage
  useEffect(() => {
    const savedVolume = localStorage.getItem('karaoke-volume')
    if (savedVolume) {
      const vol = parseInt(savedVolume)
      if (!isNaN(vol) && vol >= 0 && vol <= 100) {
        setVolume(vol)
        if (window.electronAPI) {
          window.electronAPI.setVolume(vol)
        }
      }
    }
  }, [])

  // Save volume to localStorage
  useEffect(() => {
    localStorage.setItem('karaoke-volume', volume.toString())
  }, [volume])

  // Cập nhật thời gian video
  useEffect(() => {
    if (isVideoWindowOpen && window.electronAPI) {
      const updateTime = async () => {
        try {
          const time = await window.electronAPI.getVideoTime()
          const dur = await window.electronAPI.getVideoDuration()
          setCurrentTime(time || 0)
          setDuration(dur || 0)
        } catch (e) {
          console.error('Error getting video time:', e)
        }
      }

      updateTime()
      intervalRef.current = setInterval(updateTime, 1000) // Cập nhật mỗi giây

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current)
        }
      }
    } else {
      setCurrentTime(0)
      setDuration(0)
    }
  }, [isVideoWindowOpen])

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00'
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleSeek = (e) => {
    if (!window.electronAPI || !duration) return
    const rect = e.currentTarget.getBoundingClientRect()
    const percent = (e.clientX - rect.left) / rect.width
    const seekTime = Math.max(0, Math.min(duration, percent * duration))
    
    // Cập nhật local state ngay
    setCurrentTime(seekTime)
    
    // Gửi lệnh seek
    if (onSeek) {
      onSeek(seekTime)
    }
    
    // Gọi seek với delay nhỏ để đảm bảo lệnh được gửi
    setTimeout(() => {
      if (window.electronAPI) {
        window.electronAPI.seekVideo(seekTime)
      }
    }, 50)
  }

  const handleSeekBackward = () => {
    if (!window.electronAPI || !currentTime) return
    const newTime = Math.max(0, currentTime - 10)
    
    // Cập nhật local state ngay
    setCurrentTime(newTime)
    
    // Gửi lệnh seek
    if (onSeek) {
      onSeek(newTime)
    }
    
    // Gọi seek với delay nhỏ
    setTimeout(() => {
      if (window.electronAPI) {
        window.electronAPI.seekVideo(newTime)
      }
    }, 50)
  }

  const handleSeekForward = () => {
    if (!window.electronAPI || !duration || currentTime >= duration) return
    const newTime = Math.min(duration, currentTime + 10)
    
    // Cập nhật local state ngay
    setCurrentTime(newTime)
    
    // Gửi lệnh seek
    if (onSeek) {
      onSeek(newTime)
    }
    
    // Gọi seek với delay nhỏ
    setTimeout(() => {
      if (window.electronAPI) {
        window.electronAPI.seekVideo(newTime)
      }
    }, 50)
  }

  const handleVolumeChange = (e) => {
    const newVolume = parseInt(e.target.value)
    setVolume(newVolume)
    if (window.electronAPI) {
      window.electronAPI.setVolume(newVolume)
    }
  }

  const handleMute = () => {
    if (volume > 0) {
      if (window.electronAPI) {
        window.electronAPI.setVolume(0)
      }
      setVolume(0)
    } else {
      const newVolume = 50
      setVolume(newVolume)
      if (window.electronAPI) {
        window.electronAPI.setVolume(newVolume)
      }
    }
  }
  return (
    <div className="card">
      <h2 className="text-xl font-semibold mb-4 text-neon-blue">
        🎮 Điều khiển
      </h2>

      {currentVideo ? (
        <div className="space-y-4">
          {/* Video hiện tại */}
          <div className="bg-gray-800/50 rounded-lg p-4">
            <img
              src={currentVideo.thumbnail}
              alt={currentVideo.title}
              className="w-full h-32 object-cover rounded mb-3"
            />
            <h3 className="font-medium text-sm line-clamp-2 text-white">
              {currentVideo.title}
            </h3>
            <p className="text-xs text-gray-400 mt-1">{currentVideo.channel}</p>
          </div>

          {/* Nút điều khiển */}
          <div className="space-y-2">
            {!isVideoWindowOpen ? (
              <button
                onClick={onPlay}
                className="btn-primary w-full py-3 text-lg font-bold"
              >
                ▶️ Phát trên màn hình 2
              </button>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={onPrevious}
                    disabled={!canGoPrevious}
                    className="btn-secondary py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    ⏮️ Trước
                  </button>
                  <button
                    onClick={onNext}
                    disabled={!canGoNext}
                    className="btn-secondary py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Tiếp ⏭️
                  </button>
                </div>

                {/* Timeline và điều khiển tua */}
                {duration > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span>{formatTime(currentTime)}</span>
                      <span>{formatTime(duration)}</span>
                    </div>
                    <div
                      onClick={handleSeek}
                      className="w-full h-2 bg-gray-700 rounded-full cursor-pointer hover:bg-gray-600 transition-colors relative"
                      title="Click để tua video"
                    >
                      <div
                        className="h-full bg-gradient-to-r from-neon-blue to-neon-purple rounded-full transition-all"
                        style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
                      />
                      <div
                        className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-neon-blue rounded-full border-2 border-white shadow-lg"
                        style={{ left: `${duration > 0 ? (currentTime / duration) * 100 : 0}%`, transform: 'translate(-50%, -50%)' }}
                      />
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={handleSeekBackward}
                        className="btn-secondary px-3 py-1 text-xs"
                        title="Tua lùi 10 giây"
                      >
                        ⏪ -10s
                      </button>
                      {isPlaying ? (
                        <button
                          onClick={onPause}
                          className="btn-secondary px-4 py-1"
                        >
                          ⏸️ Tạm dừng
                        </button>
                      ) : (
                        <button
                          onClick={onResume}
                          className="btn-primary px-4 py-1"
                        >
                          ▶️ Tiếp tục
                        </button>
                      )}
                      <button
                        onClick={handleSeekForward}
                        className="btn-secondary px-3 py-1 text-xs"
                        title="Tua tiến 10 giây"
                      >
                        +10s ⏩
                      </button>
                    </div>
                  </div>
                )}

                {!duration && (
                  <>
                    {isPlaying ? (
                      <button
                        onClick={onPause}
                        className="btn-secondary w-full py-2"
                      >
                        ⏸️ Tạm dừng
                      </button>
                    ) : (
                      <button
                        onClick={onResume}
                        className="btn-primary w-full py-2"
                      >
                        ▶️ Tiếp tục
                      </button>
                    )}
                  </>
                )}

                {/* Điều khiển âm lượng */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm text-gray-400">🔊 Âm lượng</label>
                    <span className="text-xs text-neon-blue font-bold">{volume}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleMute}
                      className="text-gray-400 hover:text-white transition-colors px-2 text-lg"
                      title={volume > 0 ? 'Tắt tiếng' : 'Bật tiếng'}
                    >
                      {volume > 0 ? '🔊' : '🔇'}
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={volume}
                      onChange={handleVolumeChange}
                      className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                      style={{
                        background: `linear-gradient(to right, #00f3ff 0%, #00f3ff ${volume}%, #374151 ${volume}%, #374151 100%)`
                      }}
                    />
                  </div>
                </div>

                <button
                  onClick={onCloseVideo}
                  className="btn-secondary w-full py-2 bg-red-900/50 hover:bg-red-800/50 border-red-700"
                >
                  ❌ Đóng màn hình 2
                </button>
              </>
            )}
          </div>

          {/* Thông tin trạng thái */}
          <div className="text-xs text-gray-500 space-y-1">
            <p>
              {isVideoWindowOpen ? (
                <span className="text-neon-green">✓ Màn hình 2 đang mở</span>
              ) : (
                <span>Màn hình 2 chưa mở</span>
              )}
            </p>
            <p>
              {isPlaying ? (
                <span className="text-neon-blue">● Đang phát</span>
              ) : (
                <span>Đã tạm dừng</span>
              )}
            </p>
          </div>
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <p className="mb-4">Chưa có bài hát nào được chọn</p>
          <p className="text-sm">
            Click vào bài hát trong danh sách phát để bắt đầu
          </p>
        </div>
      )}
    </div>
  )
}

