import { formatDuration } from '../utils/youtubeApi'

export default function Playlist({ playlist, currentIndex, onPlay, onSelect, onRemove }) {
  if (playlist.length === 0) {
    return (
      <div className="card">
        <p className="text-gray-500 text-center py-8">
          Danh sách phát trống. Thêm bài hát từ kết quả tìm kiếm!
        </p>
      </div>
    )
  }

  return (
    <div className="card">
      <h2 className="text-xl font-semibold mb-4 text-neon-pink">
        🎵 Danh sách phát ({playlist.length})
      </h2>
      <div className="space-y-2 max-h-[600px] overflow-y-auto">
        {playlist.map((video, index) => (
          <div
            key={video.id}
            className={`bg-gray-800/50 rounded-lg p-3 transition-all cursor-pointer ${
              index === currentIndex
                ? 'border-2 border-neon-blue shadow-lg shadow-neon-blue/50'
                : 'hover:bg-gray-800 border border-gray-700'
            }`}
            onClick={() => {
              if (onSelect) {
                onSelect(index)
              } else {
                onPlay(index)
              }
            }}
            onDoubleClick={() => onPlay(index)}
          >
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0">
                <span className="text-neon-blue font-bold text-lg">
                  {index + 1}
                </span>
              </div>
              <img
                src={video.thumbnail}
                alt={video.title}
                className="w-20 h-14 object-cover rounded"
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-sm line-clamp-1 text-white">
                  {video.title}
                </h3>
                <p className="text-xs text-gray-400 mt-1">{video.channel}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-gray-500">
                    ⏱️ {formatDuration(video.duration)}
                  </span>
                  {index === currentIndex && (
                    <span className="text-xs text-neon-blue animate-pulse">
                      ● Đang phát
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onRemove(index)
                }}
                className="text-red-400 hover:text-red-300 px-2 py-1 text-sm"
                title="Xóa bài hát"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

