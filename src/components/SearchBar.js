import React, { useState } from 'react';
import './SearchBar.css';

const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

const XIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

const POPULAR_ARTISTS = [
  'Abel Tesfaye',
  'The Weeknd',
  'Drake',
  'Taylor Swift',
  'Kendrick Lamar',
  'Rihanna',
  'Coldplay',
  'Billie Eilish',
  'Teddy Afro',
  'Bruno Mars',
];

const CATEGORIES = [
  'All',
  'Trending',
  'Pop',
  'Hip-Hop',
  'R&B',
  'Rock',
  'Afrobeats',
  'Electronic',
  'Chill',
];

const SearchBar = ({
  onSearch,
  selectedCategory,
  onCategoryChange,
  loading,
}) => {
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);

  const handleChange = (e) => {
    const val = e.target.value;
    setValue(val);
    onSearch(val, selectedCategory);
  };

  const handleClear = () => {
    setValue('');
    onSearch('', selectedCategory);
  };

  const handleSuggestionSelect = (s) => {
    setValue(s);
    onSearch(s, selectedCategory);
    setFocused(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      onSearch(value, selectedCategory);
      setFocused(false);
    }
    if (e.key === 'Escape') {
      handleClear();
      setFocused(false);
    }
  };

  return (
    <div className="search-component">
      <div className={`search-input-wrapper ${focused ? 'focused' : ''}`}>
        <span className="search-icon-badge">
          <SearchIcon />
        </span>
        <input
          type="text"
          className="search-field"
          placeholder="Search songs, artists, albums, or lyrics..."
          value={value}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 200)}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          spellCheck="false"
        />
        {loading ? (
          <div className="search-spinner" />
        ) : (
          value && (
            <button
              className="clear-search-btn"
              onClick={handleClear}
              aria-label="Clear search"
            >
              <XIcon />
            </button>
          )
        )}
      </div>

      {/* Category Pills */}
      <div className="category-chips-row">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={`category-pill ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => onCategoryChange(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Suggestions Popup */}
      {focused && !value && (
        <div className="suggestions-popover">
          <div className="suggestions-header">
            <span>🔥 Popular Artists & Searches</span>
          </div>
          <div className="suggestions-list">
            {POPULAR_ARTISTS.map((artist) => (
              <button
                key={artist}
                className="suggestion-tag"
                onMouseDown={() => handleSuggestionSelect(artist)}
              >
                {artist}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;
