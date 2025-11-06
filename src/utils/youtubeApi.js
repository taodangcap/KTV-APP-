// YouTube Data API v3 helper functions

const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY || 'YOUR_API_KEY_HERE';
const API_URL = 'https://www.googleapis.com/youtube/v3';

/**
 * Extract video ID from YouTube URL
 */
export function extractVideoId(url) {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }

  return null;
}

/**
 * Search YouTube videos
 * @param {string} query - Search query
 * @param {boolean} isKaraokeMode - If true, append "karaoke" to search query
 */
export async function getYouTubeVideos(query, isKaraokeMode = true) {
  // Nếu là URL YouTube, lấy video ID
  const videoId = extractVideoId(query);
  
  if (videoId) {
    // Lấy thông tin video từ ID
    try {
      const response = await fetch(
        `${API_URL}/videos?part=snippet,contentDetails&id=${videoId}&key=${API_KEY}`
      );
      const data = await response.json();
      
      if (data.items && data.items.length > 0) {
        const item = data.items[0];
        return [{
          id: item.id,
          videoId: item.id,
          title: item.snippet.title,
          channel: item.snippet.channelTitle,
          thumbnail: item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default?.url,
          duration: item.contentDetails.duration,
        }];
      }
    } catch (error) {
      console.error('Error fetching video:', error);
      throw new Error('Không thể lấy thông tin video từ URL');
    }
  }

  // Tìm kiếm bằng từ khóa
  try {
    const searchQuery = isKaraokeMode ? `${query} karaoke` : query;
    const response = await fetch(
      `${API_URL}/search?part=snippet&q=${encodeURIComponent(searchQuery)}&type=video&maxResults=20&key=${API_KEY}`
    );
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.items) {
      return [];
    }

    // Lấy thêm thông tin duration cho từng video
    const videoIds = data.items.map(item => item.id.videoId).join(',');
    const detailsResponse = await fetch(
      `${API_URL}/videos?part=contentDetails&id=${videoIds}&key=${API_KEY}`
    );
    const detailsData = await detailsResponse.json();
    const durationMap = {};
    if (detailsData.items) {
      detailsData.items.forEach(item => {
        durationMap[item.id] = item.contentDetails.duration;
      });
    }

    return data.items.map(item => ({
      id: item.id.videoId,
      videoId: item.id.videoId,
      title: item.snippet.title,
      channel: item.snippet.channelTitle,
      thumbnail: item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default?.url,
      duration: durationMap[item.id.videoId] || 'PT0S',
    }));
  } catch (error) {
    console.error('Search error:', error);
    throw error;
  }
}

/**
 * Format duration from ISO 8601 to readable format
 */
export function formatDuration(duration) {
  if (!duration) return 'N/A';
  
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return duration;

  const hours = parseInt(match[1] || 0);
  const minutes = parseInt(match[2] || 0);
  const seconds = parseInt(match[3] || 0);

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

