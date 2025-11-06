import { formatDuration } from '../utils/youtubeApi'

export default function SearchResults({ results, onAddToPlaylist }) {
  if (results.length === 0) {
    return (
      <div className="card">
        <p className="text-gray-500 text-center py-8">
          Nhập từ khóa hoặc link YouTube để tìm kiếm bài hát karaoke
        </p>
      </div>
    )
  }

  return (
    <div className="card">
      <h2 className="text-xl font-semibold mb-4 text-neon-purple">
        📋 Kết quả tìm kiếm ({results.length})
      </h2>
      <div className="space-y-3 max-h-[600px] overflow-y-auto">
        {results.map((video) => (
          <div
            key={video.id}
            className="bg-gray-800/50 rounded-lg p-3 hover:bg-gray-800 transition-all animate-slide-in"
          >
            <div className="flex gap-3">
              <img
                src={video.thumbnail}
                alt={video.title}
                className="w-24 h-16 object-cover rounded"
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-sm line-clamp-2 text-white">
                  {video.title}
                </h3>
                <p className="text-xs text-gray-400 mt-1">{video.channel}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-500">
                    ⏱️ {formatDuration(video.duration)}
                  </span>
                  <button
                    onClick={() => onAddToPlaylist(video)}
                    className="btn-primary text-xs px-3 py-1"
                  >
                    ➕ Thêm
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

