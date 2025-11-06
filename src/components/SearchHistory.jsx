export default function SearchHistory({ history, onSelectHistory, onClearHistory }) {
  if (history.length === 0) {
    return null;
  }

  return (
    <div className="card mt-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-neon-purple">📜 Lịch sử tìm kiếm</h3>
        <button
          onClick={onClearHistory}
          className="text-xs text-gray-400 hover:text-red-400 transition-colors"
          title="Xóa tất cả lịch sử"
        >
          🗑️ Xóa
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {history.map((item, index) => (
          <button
            key={index}
            onClick={() => onSelectHistory(item)}
            className="text-xs px-3 py-1 bg-gray-800 hover:bg-gray-700 rounded-full text-gray-300 hover:text-white transition-all border border-gray-700 hover:border-neon-blue/50"
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}

