import React, { useState } from 'react';
import SearchBar from './SearchBar';
import TrackCard from './TrackCard';
import './SearchView.css';

const GridViewIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
  </svg>
);

const ListViewIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6" />
    <line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" />
    <line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
);

const SparklesIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3l1.912 5.813a2 2 0 001.275 1.275L21 12l-5.813 1.912a2 2 0 00-1.275 1.275L12 21l-1.912-5.813a2 2 0 00-1.275-1.275L3 12l5.813-1.912a2 2 0 001.275-1.275L12 3z" />
  </svg>
);

const SearchView = ({
  results,
  loading,
  error,
  totalResults,
  nextPageToken,
  query,
  selectedCategory,
  onSearch,
  onCategoryChange,
  loadMore,
}) => {
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'grid'

  const showEmpty = !loading && !error && (query || selectedCategory !== 'All') && results.length === 0;
  const showInitialState = !loading && !error && !query && selectedCategory === 'All' && results.length === 0;
  const showResults = results.length > 0;

  return (
    <div className="search-view-container">
      {/* Hero Section */}
      <section className="hero-banner">
        <div className="hero-badge">
          <SparklesIcon />
          <span>Abel Music Search Application</span>
        </div>
        <h1 className="hero-heading">
          Discover & Stream Your <em>Favorite Sound</em>
        </h1>
        <p className="hero-subtext">
          Search millions of tracks, artists, albums, and HD music videos powered by YouTube.
        </p>

        <SearchBar
          onSearch={onSearch}
          selectedCategory={selectedCategory}
          onCategoryChange={onCategoryChange}
          loading={loading}
        />
      </section>

      {/* Error Message */}
      {error && (
        <div className="search-alert error">
          <div className="alert-content">
            <span className="alert-icon">⚠️</span>
            <div>
              <strong>Search Error</strong>
              <p>{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Loading Spinner */}
      {loading && results.length === 0 && (
        <div className="search-loading-box">
          <div className="pulsing-waveform">
            <span /><span /><span /><span /><span />
          </div>
          <p>Searching Abel Music database...</p>
        </div>
      )}

      {/* Empty State */}
      {showEmpty && (
        <div className="search-empty-box">
          <div className="empty-emoji">🎵</div>
          <h3>No tracks found</h3>
          <p>
            We couldn't find anything matching "<strong>{query}</strong>".
          </p>
          <span className="empty-hint">Try searching for an artist, song title, or genre chip above.</span>
        </div>
      )}

      {/* Initial Landing Hero Prompt */}
      {showInitialState && (
        <div className="initial-discover-grid">
          <div className="discover-card">
            <span className="discover-icon">🎧</span>
            <h4>Millions of Songs</h4>
            <p>Access high quality music audio and official music videos from top artists worldwide.</p>
          </div>
          <div className="discover-card">
            <span className="discover-icon">⚡</span>
            <h4>Instant Playback</h4>
            <p>Listen directly with persistent background audio player controls and HD video viewing.</p>
          </div>
          <div className="discover-card">
            <span className="discover-icon">❤️</span>
            <h4>Save Favorites</h4>
            <p>Build your personal favorites library that syncs locally on your device.</p>
          </div>
        </div>
      )}

      {/* Search Results Display */}
      {showResults && (
        <section className="results-container">
          <div className="results-top-bar">
            <div className="results-info">
              <h2>
                Search Results {query ? `for "${query}"` : selectedCategory !== 'All' ? `in ${selectedCategory}` : ''}
              </h2>
              {totalResults > 0 && (
                <span className="results-count">
                  {totalResults.toLocaleString()} tracks found
                </span>
              )}
            </div>

            <div className="view-mode-toggle">
              <button
                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                title="List View"
                aria-label="List View"
              >
                <ListViewIcon />
              </button>
              <button
                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                title="Grid View"
                aria-label="Grid View"
              >
                <GridViewIcon />
              </button>
            </div>
          </div>

          <div className={viewMode === 'grid' ? 'track-grid-layout' : 'track-list-layout'}>
            {results.map((video, idx) => (
              <TrackCard
                key={`${video.id?.videoId}-${idx}`}
                track={video}
                index={idx}
                playlist={results}
                viewMode={viewMode}
              />
            ))}
          </div>

          {nextPageToken && (
            <div className="load-more-container">
              <button
                className="load-more-btn"
                onClick={loadMore}
                disabled={loading}
              >
                {loading ? 'Loading tracks...' : 'Load More Results'}
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default SearchView;
