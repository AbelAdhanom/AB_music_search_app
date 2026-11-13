import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import { useSearch } from './hooks/useSearch';
import Header from './components/Header';
import SearchView from './components/SearchView';
import FavoritesView from './components/FavoritesView';
import Player from './components/Player';
import VideoModal from './components/VideoModal';

const AppContent = () => {
  const [activeTab, setActiveTab] = useState('search');
  const {
    results,
    loading,
    error,
    totalResults,
    nextPageToken,
    query,
    selectedCategory,
    debouncedSearch,
    handleCategoryChange,
    loadMore,
  } = useSearch();

  return (
    <div className="app-viewport-root">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="app-main-content">
        {activeTab === 'search' ? (
          <SearchView
            results={results}
            loading={loading}
            error={error}
            totalResults={totalResults}
            nextPageToken={nextPageToken}
            query={query}
            selectedCategory={selectedCategory}
            onSearch={debouncedSearch}
            onCategoryChange={handleCategoryChange}
            loadMore={loadMore}
          />
        ) : (
          <FavoritesView onNavigateToSearch={() => setActiveTab('search')} />
        )}
      </main>
      <VideoModal />
      <Player />
    </div>
  );
};

const App = () => (
  <AppProvider>
    <AppContent />
  </AppProvider>
);

export default App;
