import { useState, useEffect } from 'react'
import SearchBar from './components/SearchBar'
import SearchResults from './components/SearchResults'
import Playlist from './components/Playlist'
import ControlPanel from './components/ControlPanel'
import { getYouTubeVideos } from './utils/youtubeApi'

function App() {
  const [searchResults, setSearchResults] = useState([])
  const [playlist, setPlaylist] = useState([])
  const [currentVideoIndex, setCurrentVideoIndex] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isVideoWindowOpen, setIsVideoWindowOpen] = useState(false)
  const [searchHistory, setSearchHistory] = useState([])
  const [isKaraokeMode, setIsKaraokeMode] = useState(true)

  // Load playlist and search history from localStorage
  useEffect(() => {
    const savedPlaylist = localStorage.getItem('karaoke-playlist')
    if (savedPlaylist) {
      try {
        const parsed = JSON.parse(savedPlaylist)
        setPlaylist(parsed)
      } catch (e) {
        console.error('Error loading playlist:', e)
      }
    }

    const savedHistory = localStorage.getItem('karaoke-search-history')
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory)
        setSearchHistory(parsed)
      } catch (e) {
        console.error('Error loading search history:', e)
      }
    }

    const savedMode = localStorage.getItem('karaoke-search-mode')
    if (savedMode !== null) {
      setIsKaraokeMode(savedMode === 'true')
    }
  }, [])

  // Save playlist to localStorage
  useEffect(() => {
    if (playlist.length > 0) {
      localStorage.setItem('karaoke-playlist', JSON.stringify(playlist))
    } else {
      localStorage.removeItem('karaoke-playlist')
    }
  }, [playlist])

  // Save search history to localStorage
  useEffect(() => {
    if (searchHistory.length > 0) {
      localStorage.setItem('karaoke-search-history', JSON.stringify(searchHistory))
    } else {
      localStorage.removeItem('karaoke-search-history')
    }
  }, [searchHistory])

  // Save search mode to localStorage
  useEffect(() => {
    localStorage.setItem('karaoke-search-mode', String(isKaraokeMode))
  }, [isKaraokeMode])

  // Listen for video ended event
  useEffect(() => {
    if (window.electronAPI) {
      const handleVideoEnded = () => {
        if (currentVideoIndex < playlist.length - 1) {
          const nextIndex = currentVideoIndex + 1
          setCurrentVideoIndex(nextIndex)
          if (playlist[nextIndex]) {
            setIsPlaying(true)
            window.electronAPI.playVideoOnScreen2(playlist[nextIndex].videoId)
            setIsVideoWindowOpen(true)
          }
        } else {
          setIsPlaying(false)
          setCurrentVideoIndex(-1)
          window.electronAPI.closeVideoWindow()
          setIsVideoWindowOpen(false)
        }
      }
      
      window.electronAPI.onVideoEnded(handleVideoEnded)
      
      // Cleanup listener khi component unmount hoặc dependencies thay đổi
      return () => {
        // Note: Electron IPC listeners need manual cleanup if available
      }
    }
  }, [currentVideoIndex, playlist])

  const handleSearch = async (query, karaokeMode = isKaraokeMode) => {
    if (!query.trim()) {
      setSearchResults([])
      return
    }

    try {
      const results = await getYouTubeVideos(query, karaokeMode)
      setSearchResults(results)
      
      // Thêm vào lịch sử tìm kiếm (tối đa 20 mục)
      setSearchHistory(prev => {
        const newHistory = [query, ...prev.filter(item => item !== query)]
        return newHistory.slice(0, 20)
      })
    } catch (error) {
      console.error('Search error:', error)
      alert('Lỗi tìm kiếm. Vui lòng kiểm tra API key hoặc kết nối mạng.')
    }
  }

  const handleSelectHistory = (query) => {
    handleSearch(query, isKaraokeMode)
  }

  const handleClearHistory = () => {
    if (confirm('Bạn có chắc muốn xóa tất cả lịch sử tìm kiếm?')) {
      setSearchHistory([])
    }
  }

  const handleToggleMode = () => {
    setIsKaraokeMode(prev => !prev)
  }

  const handleAddToPlaylist = (video) => {
    if (!playlist.find(v => v.id === video.id)) {
      setPlaylist([...playlist, video])
    }
  }

  const handleSelectVideo = (index) => {
    // Chỉ chọn bài hát, không phát (hiển thị thông tin ở bảng điều khiển)
    setCurrentVideoIndex(index)
    setIsPlaying(false)
  }

  const handlePlayVideo = (index) => {
    setCurrentVideoIndex(index)
    setIsPlaying(true)
    if (window.electronAPI && playlist[index]) {
      window.electronAPI.playVideoOnScreen2(playlist[index].videoId)
      setIsVideoWindowOpen(true)
    } else if (!window.electronAPI) {
      // Fallback: mở video trong tab mới nếu không có Electron
      if (playlist[index]) {
        window.open(`https://www.youtube.com/watch?v=${playlist[index].videoId}`, '_blank')
      }
    }
  }

  const handlePlayCurrent = () => {
    if (currentVideoIndex >= 0 && currentVideoIndex < playlist.length) {
      handlePlayVideo(currentVideoIndex)
    } else if (playlist.length > 0) {
      handlePlayVideo(0)
    }
  }

  const handlePause = () => {
    if (window.electronAPI) {
      window.electronAPI.pauseVideo()
      setIsPlaying(false)
    }
  }

  const handleResume = () => {
    if (window.electronAPI) {
      window.electronAPI.resumeVideo()
      setIsPlaying(true)
    }
  }

  const handleNext = () => {
    if (currentVideoIndex < playlist.length - 1) {
      const nextIndex = currentVideoIndex + 1
      setCurrentVideoIndex(nextIndex)
      handlePlayVideo(nextIndex)
    } else {
      setIsPlaying(false)
      setCurrentVideoIndex(-1)
      if (window.electronAPI) {
        window.electronAPI.closeVideoWindow()
        setIsVideoWindowOpen(false)
      }
    }
  }

  const handlePrevious = () => {
    if (currentVideoIndex > 0) {
      const prevIndex = currentVideoIndex - 1
      setCurrentVideoIndex(prevIndex)
      handlePlayVideo(prevIndex)
    }
  }

  const handleRemoveFromPlaylist = (index) => {
    const newPlaylist = playlist.filter((_, i) => i !== index)
    setPlaylist(newPlaylist)
    
    if (index === currentVideoIndex) {
      if (window.electronAPI) {
        window.electronAPI.closeVideoWindow()
        setIsVideoWindowOpen(false)
      }
      setIsPlaying(false)
      setCurrentVideoIndex(-1)
    } else if (index < currentVideoIndex) {
      setCurrentVideoIndex(currentVideoIndex - 1)
    }
  }

  const handleCloseVideoWindow = () => {
    if (window.electronAPI) {
      window.electronAPI.closeVideoWindow()
      setIsVideoWindowOpen(false)
      setIsPlaying(false)
    }
  }

  const handleSeek = (seconds) => {
    if (window.electronAPI) {
      window.electronAPI.seekVideo(seconds)
    }
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-6">
        <header className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-neon-blue via-neon-purple to-neon-pink bg-clip-text text-transparent">
            Tiệc Cưới Hoàng Gia  
          </h1>
          <p className="text-gray-400 mt-2">Hệ thống karaoke chuyên nghiệp với màn hình kép</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cột trái: Tìm kiếm */}
          <div className="lg:col-span-1 space-y-4">
            <SearchBar 
              onSearch={handleSearch}
              searchHistory={searchHistory}
              onSelectHistory={handleSelectHistory}
              onClearHistory={handleClearHistory}
              isKaraokeMode={isKaraokeMode}
              onToggleMode={handleToggleMode}
            />
            <SearchResults 
              results={searchResults} 
              onAddToPlaylist={handleAddToPlaylist}
            />
          </div>

          {/* Cột giữa: Danh sách phát */}
          <div className="lg:col-span-1">
            <Playlist 
              playlist={playlist}
              currentIndex={currentVideoIndex}
              onSelect={handleSelectVideo}
              onPlay={handlePlayVideo}
              onRemove={handleRemoveFromPlaylist}
            />
          </div>

          {/* Cột phải: Điều khiển */}
          <div className="lg:col-span-1">
            <ControlPanel
              currentVideo={playlist[currentVideoIndex]}
              isPlaying={isPlaying}
              isVideoWindowOpen={isVideoWindowOpen}
              onPlay={handlePlayCurrent}
              onPause={handlePause}
              onResume={handleResume}
              onNext={handleNext}
              onPrevious={handlePrevious}
              onCloseVideo={handleCloseVideoWindow}
              onSeek={handleSeek}
              canGoNext={currentVideoIndex < playlist.length - 1}
              canGoPrevious={currentVideoIndex > 0}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default App

