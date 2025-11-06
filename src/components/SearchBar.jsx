import { useState } from 'react'
import SearchHistory from './SearchHistory'

export default function SearchBar({ 
  onSearch, 
  searchHistory = [], 
  onSelectHistory, 
  onClearHistory,
  isKaraokeMode = true,
  onToggleMode 
}) {
  const [query, setQuery] = useState('')
  const [isSearching, setIsSearching] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!query.trim()) return

    setIsSearching(true)
    try {
      await onSearch(query, isKaraokeMode)
    } finally {
      setIsSearching(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-neon-blue">🔍 Tìm kiếm bài hát</h2>
          <button
            onClick={onToggleMode}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
              isKaraokeMode
                ? 'bg-gradient-to-r from-neon-blue to-neon-purple text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
            title={isKaraokeMode ? 'Chuyển sang tìm kiếm bình thường' : 'Chuyển sang tìm kiếm Karaoke'}
          >
            {isKaraokeMode ? '🎤 Karaoke' : '🔍 Bình thường'}
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isKaraokeMode ? "Nhập tên bài hát karaoke hoặc link YouTube..." : "Nhập tên bài hát hoặc link YouTube..."}
            className="input-search w-full"
            disabled={isSearching}
          />
          <button
            type="submit"
            disabled={isSearching || !query.trim()}
            className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSearching ? 'Đang tìm...' : 'Tìm kiếm'}
          </button>
        </form>
        <p className="text-xs text-gray-500 mt-2">
          💡 {isKaraokeMode ? 'Đang tìm kiếm karaoke. Nhấn nút để chuyển sang chế độ bình thường.' : 'Đang tìm kiếm bình thường. Nhấn nút để chuyển sang karaoke.'}
        </p>
      </div>
      
      {searchHistory.length > 0 && (
        <SearchHistory
          history={searchHistory}
          onSelectHistory={(item) => {
            setQuery(item)
            onSelectHistory(item)
          }}
          onClearHistory={onClearHistory}
        />
      )}
    </div>
  )
}

