import { useState, useCallback, useRef } from 'react';
import { searchVideos } from '../utils/youtube';

export const useSearch = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [nextPageToken, setNextPageToken] = useState(null);
  const [totalResults, setTotalResults] = useState(0);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const debounceRef = useRef(null);

  const search = useCallback(
    async (q, category = selectedCategory, reset = true) => {
      const trimmed = q.trim();
      if (!trimmed && category === 'All') {
        setResults([]);
        setTotalResults(0);
        setQuery('');
        return;
      }

      const token = reset ? null : nextPageToken;
      setLoading(true);
      setError(null);

      if (reset) {
        setResults([]);
        setNextPageToken(null);
        setQuery(trimmed);
      }

      try {
        const searchQuery = trimmed || 'top music hits';
        const data = await searchVideos(searchQuery, token, category);
        setResults((prev) => (reset ? data.items : [...prev, ...data.items]));
        setNextPageToken(data.nextPageToken || null);
        setTotalResults(data.pageInfo?.totalResults || 0);
      } catch (err) {
        const msg =
          err.response?.data?.error?.message ||
          err.message ||
          'Search request failed. Please check your network or YouTube API configuration.';
        setError(msg);
      } finally {
        setLoading(false);
      }
    },
    [nextPageToken, selectedCategory]
  );

  const debouncedSearch = useCallback(
    (q, category = selectedCategory) => {
      clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        search(q, category, true);
      }, 400);
    },
    [search, selectedCategory]
  );

  const handleCategoryChange = useCallback(
    (cat) => {
      setSelectedCategory(cat);
      search(query, cat, true);
    },
    [query, search]
  );

  const loadMore = useCallback(() => {
    if (nextPageToken && !loading) {
      search(query, selectedCategory, false);
    }
  }, [search, query, selectedCategory, nextPageToken, loading]);

  return {
    results,
    loading,
    error,
    totalResults,
    nextPageToken,
    query,
    selectedCategory,
    search,
    debouncedSearch,
    handleCategoryChange,
    loadMore,
  };
};
