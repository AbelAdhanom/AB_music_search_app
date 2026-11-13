import axios from 'axios';

const API_KEY = process.env.REACT_APP_YOUTUBE_API_KEY;
const BASE_URL = 'https://www.googleapis.com/youtube/v3';

export const searchVideos = async (query, pageToken = null, category = 'All') => {
  if (!API_KEY) {
    throw new Error(
      'YouTube API key missing. Please verify REACT_APP_YOUTUBE_API_KEY in your .env file.'
    );
  }

  // Refine query for music search if not specified
  let searchQuery = query.trim();
  if (category && category !== 'All') {
    searchQuery = `${searchQuery} ${category} music`;
  } else if (!searchQuery.toLowerCase().includes('music') && !searchQuery.toLowerCase().includes('song')) {
    searchQuery = `${searchQuery} official music video`;
  }

  const params = {
    key: API_KEY,
    part: 'snippet',
    q: searchQuery,
    type: 'video',
    videoCategoryId: '10', // Music Category
    maxResults: 20,
    safeSearch: 'none',
  };

  if (pageToken) params.pageToken = pageToken;

  const response = await axios.get(`${BASE_URL}/search`, { params });
  const data = response.data;

  // Fetch extra details like video duration and view counts if items returned
  if (data.items && data.items.length > 0) {
    const videoIds = data.items
      .map((item) => item.id?.videoId)
      .filter(Boolean);

    if (videoIds.length > 0) {
      try {
        const details = await getVideoDetails(videoIds);
        const detailsMap = {};
        details.forEach((d) => {
          detailsMap[d.id] = {
            duration: parseDuration(d.contentDetails?.duration),
            viewCount: formatViewCount(d.statistics?.viewCount),
            likeCount: formatViewCount(d.statistics?.likeCount),
          };
        });

        // Attach details to items
        data.items = data.items.map((item) => ({
          ...item,
          extraDetails: detailsMap[item.id?.videoId] || {},
        }));
      } catch (e) {
        console.warn('Could not load extra video details:', e);
      }
    }
  }

  return data;
};

export const getVideoDetails = async (videoIds) => {
  if (!API_KEY || !videoIds || videoIds.length === 0) return [];
  const response = await axios.get(`${BASE_URL}/videos`, {
    params: {
      key: API_KEY,
      part: 'contentDetails,statistics',
      id: Array.isArray(videoIds) ? videoIds.join(',') : videoIds,
    },
  });
  return response.data.items || [];
};

export const parseDuration = (iso) => {
  if (!iso) return '';
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return '';
  const h = parseInt(match[1] || 0, 10);
  const m = parseInt(match[2] || 0, 10);
  const s = parseInt(match[3] || 0, 10);
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
};

export const formatViewCount = (views) => {
  if (!views) return '';
  const count = Number(views);
  if (isNaN(count)) return '';
  if (count >= 1000000000) return `${(count / 1000000000).toFixed(1)}B views`;
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M views`;
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K views`;
  return `${count} views`;
};

export const getYouTubeUrl = (videoId) => `https://www.youtube.com/watch?v=${videoId}`;

export const getThumbnail = (snippet) =>
  snippet?.thumbnails?.high?.url ||
  snippet?.thumbnails?.medium?.url ||
  snippet?.thumbnails?.default?.url ||
  '';
